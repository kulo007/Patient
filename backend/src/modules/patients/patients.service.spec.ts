import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PatientsService } from './patients.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { OperationsService } from '../operations/operations.service.js';

describe('PatientsService', () => {
  let service: PatientsService;
  let prisma: {
    patient: {
      findUnique: jest.Mock;
    };
    user: {
      findUnique: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      patient: {
        findUnique: jest.MockedFunction<any> = jest.fn(),
      },
      user: {
        findUnique: jest.MockedFunction<any> = jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        { provide: PrismaService, useValue: prisma },
        { provide: OperationsService, useValue: { logAudit: jest.fn() } },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
  });

  describe('getProfile', () => {
    it('returns formatted patient profile when found', async () => {
      prisma.patient.findUnique.mockResolvedValue({
        id: 'pat-1',
        userId: 'usr-1',
        fullName: 'Aarav Patel',
        user: { phoneNumber: '+919876543210' },
        dob: '1990-01-01',
        gender: 'MALE',
        bloodGroup: 'O_POSITIVE',
        avatarUrl: null,
        medicalId: 'MED-123',
        abhaId: 'ABHA-123',
        abhaLinked: true,
        hospitalMemberships: [{ hospitalId: 'hosp-1', status: 'ACTIVE' }],
      });

      const profile = await service.getProfile('usr-1');

      expect(profile).toEqual(
        expect.objectContaining({
          id: 'pat-1',
          userId: 'usr-1',
          fullName: 'Aarav Patel',
          phone: '+919876543210',
          bloodGroup: 'O+',
          gender: 'MALE',
          abhaLinked: true,
        }),
      );
    });

    it('throws NotFoundException when patient profile does not exist', async () => {
      prisma.patient.findUnique.mockResolvedValue(null);

      await expect(service.getProfile('unknown-user')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProfile', () => {
    it('throws NotFoundException when user account does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateProfile('unknown-user', { fullName: 'Test User' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('creates profile and marks user complete on first update', async () => {
      prisma.user.findUnique.mockResolvedValue({ phoneNumber: '+919876543210' });

      const txMock = {
        patient: {
          findUnique: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockResolvedValue({
            id: 'pat-new',
            userId: 'usr-1',
            fullName: 'First Last',
            phone: '+919876543210',
            medicalId: 'PID-1234',
            dob: '1995-05-05',
            gender: 'MALE',
            bloodGroup: 'A_POSITIVE',
            avatarUrl: null,
            abhaId: null,
            abhaLinked: false,
          }),
        },
        user: {
          update: jest.fn().mockResolvedValue({}),
        },
      };

      prisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(txMock));

      const res = await service.updateProfile('usr-1', {
        fullName: 'First Last',
        dob: '1995-05-05',
        gender: 'MALE',
        bloodGroup: 'A+',
      });

      expect(txMock.patient.create).toHaveBeenCalled();
      expect(txMock.user.update).toHaveBeenCalledWith({
        where: { id: 'usr-1' },
        data: { fullName: 'First Last', isProfileComplete: true },
      });
      expect(res.fullName).toBe('First Last');
      expect(res.bloodGroup).toBe('A+');
    });

    it('updates existing patient profile', async () => {
      prisma.user.findUnique.mockResolvedValue({ phoneNumber: '+919876543210' });

      const txMock = {
        patient: {
          findUnique: jest.fn().mockResolvedValue({ id: 'pat-1', userId: 'usr-1' }),
          update: jest.fn().mockResolvedValue({
            id: 'pat-1',
            userId: 'usr-1',
            fullName: 'Updated Name',
            phone: '+919876543210',
            medicalId: 'PID-1234',
            dob: '1995-05-05',
            gender: 'FEMALE',
            bloodGroup: 'B_NEGATIVE',
            avatarUrl: 'https://example.com/avatar.png',
            abhaId: 'ABHA-999',
            abhaLinked: true,
          }),
        },
        user: {
          update: jest.fn().mockResolvedValue({}),
        },
      };

      prisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(txMock));

      const res = await service.updateProfile('usr-1', {
        fullName: 'Updated Name',
        gender: 'FEMALE',
        bloodGroup: 'B-',
      });

      expect(txMock.patient.update).toHaveBeenCalled();
      expect(res.fullName).toBe('Updated Name');
      expect(res.gender).toBe('FEMALE');
      expect(res.bloodGroup).toBe('B-');
    });
  });
});
