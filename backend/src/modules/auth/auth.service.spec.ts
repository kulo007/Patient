import { createHmac } from 'node:crypto';
import { ForbiddenException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ConfigService } from '@nestjs/config';

describe('AuthService', () => {
  const secret = 'test-only-secret-that-is-at-least-32-chars';
  let prisma: Record<string, any>;
  let config: Record<string, any>;
  let service: AuthService;

  beforeEach(() => {
    prisma = {
      otpChallenge: {
        count: jest.fn().mockResolvedValue(0),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        updateMany: jest.fn(),
      },
      authSession: { create: jest.fn(), findUnique: jest.fn() },
      user: { upsert: jest.fn() },
      $transaction: jest.fn(),
    };
    config = {
      getOrThrow: jest.fn((key: string) => ({
        OTP_HMAC_SECRET: secret,
        JWT_ACCESS_SECRET: secret,
        JWT_REFRESH_EXPIRY: '30d',
        JWT_ACCESS_EXPIRY: '15m',
      })[key]),
      get: jest.fn(() => undefined),
    };
    service = new AuthService(prisma as unknown as PrismaService, config as unknown as ConfigService);
  });

  it('refuses OTP delivery when no provider is configured and never exposes a code', async () => {
    await expect(service.requestOtp({ phoneNumber: '+919876543210' }, '127.0.0.1')).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(prisma.otpChallenge.create).not.toHaveBeenCalled();
  });

  it('rejects a missing or incorrect challenge', async () => {
    await expect(service.verifyOtp({ phoneNumber: '+919876543210', code: '123456' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('issues a signed access token and refresh session after single-use OTP consumption', async () => {
    const codeHash = createHmac('sha256', secret).update('123456').digest('base64url');
    prisma.otpChallenge.findFirst.mockResolvedValue({ id: 'challenge', codeHash, attempts: 0, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000) });
    const tx = {
      otpChallenge: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      user: { findUnique: jest.fn().mockResolvedValue(null), upsert: jest.fn().mockResolvedValue({ id: 'user-1', phoneNumber: '+919876543210', fullName: null, isProfileComplete: false, status: 'ACTIVE' }) },
      platformSettings: { findUnique: jest.fn().mockResolvedValue({ patientRegistrationEnabled: true }) },
      authSession: { create: jest.fn().mockResolvedValue({ id: 'session-1' }) },
    };
    prisma.$transaction.mockImplementation((callback: (arg: typeof tx) => unknown) => callback(tx));
    const result = await service.verifyOtp({ phoneNumber: '+919876543210', code: '123456' });
    expect(tx.otpChallenge.updateMany).toHaveBeenCalled();
    expect(result.isNewUser).toBe(true);
    expect(result.refreshToken).toBeTruthy();
    expect(service.verifyToken(result.accessToken).sub).toBe('user-1');
  });

  it('blocks creation of new accounts when platform registration is disabled', async () => {
    const codeHash = createHmac('sha256', secret).update('123456').digest('base64url');
    prisma.otpChallenge.findFirst.mockResolvedValue({ id: 'challenge', codeHash, attempts: 0, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000) });
    const tx = {
      otpChallenge: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      user: { findUnique: jest.fn().mockResolvedValue(null), upsert: jest.fn() },
      platformSettings: { findUnique: jest.fn().mockResolvedValue({ patientRegistrationEnabled: false }) },
      authSession: { create: jest.fn() },
    };
    prisma.$transaction.mockImplementation((callback: (arg: typeof tx) => unknown) => callback(tx));
    await expect(service.verifyOtp({ phoneNumber: '+919876543210', code: '123456' })).rejects.toBeInstanceOf(ForbiddenException);
    expect(tx.user.upsert).not.toHaveBeenCalled();
  });

  it('rejects tampered access tokens', () => {
    expect(() => service.verifyToken('a.b.c')).toThrow(UnauthorizedException);
  });
});
