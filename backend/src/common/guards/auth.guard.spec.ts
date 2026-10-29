import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from '../../modules/auth/auth.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('AuthGuard', () => {
  const authService = { verifyToken: jest.fn() };
  const prisma = { user: { findUnique: jest.fn() }, authSession: { findUnique: jest.fn() } };
  const reflector = { getAllAndOverride: jest.fn() };
  const guard = new AuthGuard(authService as unknown as AuthService, prisma as unknown as PrismaService, reflector as unknown as Reflector);
  const context = (request: unknown) => ({ switchToHttp: () => ({ getRequest: () => request }), getHandler: () => ({}), getClass: () => ({}) }) as ExecutionContext;

  beforeEach(() => jest.clearAllMocks());

  it('denies requests by default without a bearer token', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    await expect(guard.canActivate(context({ headers: {} }))).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('allows only a live user and session for the signed access token', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    authService.verifyToken.mockReturnValue({ sub: 'user-a', sid: 'session-a' });
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    const request: any = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(request.user.sub).toBe('user-a');
  });

  it('revokes ordinary access for disabled accounts', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    authService.verifyToken.mockReturnValue({ sub: 'user-a', sid: 'session-a' });
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'DISABLED' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    await expect(guard.canActivate(context({ headers: { authorization: 'Bearer token' } }))).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
