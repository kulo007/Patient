import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AbhaService } from './abha.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ABDM_CLIENT } from './interfaces/abdm-client.interface.js';
import { AbdmClientMockService } from './services/abdm-client.mock.js';
import { AbhaOtpMethod } from './dto/abha.dto.js';

describe('AbhaService', () => {
  let service: AbhaService;
  let prisma: any;
  let abdmClient: AbdmClientMockService;

  const mockUserId = 'user-uuid-1234';

  beforeEach(async () => {
    prisma = {
      abhaTransaction: {
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn().mockImplementation(({ data }) =>
          Promise.resolve({
            id: 'txn-uuid-1',
            ...data,
            attemptCount: 0,
            status: 'PENDING',
          }),
        ),
        findFirst: jest.fn(),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve(data)),
      },
      abhaConsent: {
        create: jest.fn().mockResolvedValue({ id: 'consent-1' }),
      },
      abhaAccount: {
        upsert: jest.fn().mockImplementation(({ create }) =>
          Promise.resolve({ id: 'account-1', ...create }),
        ),
        findFirst: jest.fn(),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve(data)),
      },
      patient: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      user: {
        update: jest.fn().mockResolvedValue({ id: mockUserId, isAbhaSkipped: true }),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AbhaService,
        { provide: PrismaService, useValue: prisma },
        { provide: ABDM_CLIENT, useClass: AbdmClientMockService },
      ],
    }).compile();

    service = module.get<AbhaService>(AbhaService);
    abdmClient = module.get(ABDM_CLIENT);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('requestLinkOtp', () => {
    it('generates a link OTP and creates a short-lived transaction', async () => {
      const result = await service.requestLinkOtp(mockUserId, {
        identifier: '14-2355-4390-8711',
        method: AbhaOtpMethod.MOBILE,
      });

      expect(result).toHaveProperty('txnId', 'txn-uuid-1');
      expect(result).toHaveProperty('maskedTarget');
      expect(prisma.abhaTransaction.create).toHaveBeenCalled();
    });

    it('enforces rate limits on excessive OTP requests', async () => {
      prisma.abhaTransaction.count.mockResolvedValueOnce(6);

      await expect(
        service.requestLinkOtp(mockUserId, {
          identifier: '14-2355-4390-8711',
          method: AbhaOtpMethod.MOBILE,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('verifyLinkOtp', () => {
    it('verifies OTP, records consent, and links ABHA to user and patient', async () => {
      prisma.abhaTransaction.findFirst.mockResolvedValueOnce({
        id: 'txn-uuid-1',
        userId: mockUserId,
        flowType: 'LINK',
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 600000),
        attemptCount: 0,
        abdmTxnId: 'abdm-txn-1',
      });

      const result = await service.verifyLinkOtp(mockUserId, {
        txnId: 'txn-uuid-1',
        otp: '123456',
        consent: true,
      });

      expect(result.success).toBe(true);
      expect(prisma.abhaConsent.create).toHaveBeenCalled();
      expect(prisma.abhaAccount.upsert).toHaveBeenCalled();
      expect(prisma.patient.updateMany).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        data: expect.objectContaining({ abhaLinked: true }),
      });
    });

    it('rejects expired transactions', async () => {
      prisma.abhaTransaction.findFirst.mockResolvedValueOnce({
        id: 'txn-uuid-1',
        userId: mockUserId,
        flowType: 'LINK',
        status: 'PENDING',
        expiresAt: new Date(Date.now() - 10000), // Expired
        attemptCount: 0,
        abdmTxnId: 'abdm-txn-1',
      });

      await expect(
        service.verifyLinkOtp(mockUserId, {
          txnId: 'txn-uuid-1',
          otp: '123456',
          consent: true,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('create ABHA flow', () => {
    it('requests Aadhaar OTP and creates transaction', async () => {
      const result = await service.requestCreateAadhaarOtp(mockUserId, {
        aadhaar: '1234-5678-9012',
        consent: true,
      });

      expect(result).toHaveProperty('txnId', 'txn-uuid-1');
      expect(result).toHaveProperty('maskedMobile');
      expect(prisma.abhaConsent.create).toHaveBeenCalled();
    });

    it('verifies Aadhaar OTP and stores verified profile in transaction', async () => {
      prisma.abhaTransaction.findFirst.mockResolvedValueOnce({
        id: 'txn-uuid-1',
        userId: mockUserId,
        flowType: 'CREATE',
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 600000),
        attemptCount: 0,
        abdmTxnId: 'abdm-create-1',
      });

      const result = await service.verifyCreateOtp(mockUserId, {
        txnId: 'txn-uuid-1',
        otp: '123456',
      });

      expect(result.verified).toBe(true);
      expect(result).toHaveProperty('abhaNumber');
    });

    it('registers chosen ABHA address and links the account', async () => {
      prisma.abhaTransaction.findFirst.mockResolvedValueOnce({
        id: 'txn-uuid-1',
        userId: mockUserId,
        flowType: 'CREATE',
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 600000),
        abdmTxnId: 'abdm-create-1',
        metadata: {
          abhaNumber: '91-1122-3344-5566',
          name: 'Priya Sharma',
          mobileMasked: 'XXXXXX9876',
        },
      });

      const result = await service.createAddress(mockUserId, {
        txnId: 'txn-uuid-1',
        abhaAddress: 'priya.care@abdm',
      });

      expect(result.success).toBe(true);
      expect(prisma.abhaAccount.upsert).toHaveBeenCalled();
      expect(prisma.patient.updateMany).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        data: expect.objectContaining({ abhaLinked: true }),
      });
    });
  });

  describe('getMe, unlinkMe, skip', () => {
    it('returns linked: false if account does not exist', async () => {
      prisma.abhaAccount.findFirst.mockResolvedValueOnce(null);
      const result = await service.getMe(mockUserId);
      expect(result.linked).toBe(false);
    });

    it('unlinks an existing ABHA account', async () => {
      prisma.abhaAccount.findFirst.mockResolvedValueOnce({
        id: 'account-1',
        userId: mockUserId,
        status: 'LINKED',
      });

      const result = await service.unlinkMe(mockUserId);
      expect(result.success).toBe(true);
      expect(prisma.abhaAccount.update).toHaveBeenCalledWith({
        where: { id: 'account-1' },
        data: { status: 'UNLINKED' },
      });
      expect(prisma.patient.updateMany).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        data: { abhaLinked: false },
      });
    });

    it('records skip state', async () => {
      const result = await service.skip(mockUserId);
      expect(result.success).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUserId },
        data: { isAbhaSkipped: true },
      });
    });
  });
});
