import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { HospitalAccessGuard } from './hospital-access.guard.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Reflector } from '@nestjs/core';

describe('HospitalAccessGuard', () => {
  const prisma = { hospitalMembership: { findMany: jest.fn() } };
  const reflector = { getAllAndOverride: jest.fn() };
  const guard = new HospitalAccessGuard(prisma as unknown as PrismaService, reflector as unknown as Reflector);
  const context = (request: unknown) => ({ switchToHttp: () => ({ getRequest: () => request }), getHandler: () => ({}), getClass: () => ({}) }) as ExecutionContext;

  beforeEach(() => jest.clearAllMocks());

  it('requires permission metadata and a hospital selector', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    await expect(guard.canActivate(context({ headers: { 'x-hospital-id': 'hospital-a' }, user: { sub: 'user-a' } })))
      .rejects.toBeInstanceOf(ForbiddenException);
    reflector.getAllAndOverride.mockReturnValue(['catalog.read']);
    await expect(guard.canActivate(context({ headers: {}, user: { sub: 'user-a' } })))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('authorizes only permissions from active membership roles in the selected tenant', async () => {
    reflector.getAllAndOverride.mockReturnValue(['catalog.read']);
    const request: any = { headers: { 'x-hospital-id': 'hospital-a' }, user: { sub: 'user-a' } };
    prisma.hospitalMembership.findMany.mockResolvedValue([{
      id: 'membership-a',
      roles: [{ role: { deletedAt: null, scope: 'HOSPITAL', hospitalId: 'hospital-a', permissions: [{ permission: { key: 'catalog.read', scope: 'HOSPITAL' } }] } }],
    }]);
    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(prisma.hospitalMembership.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: {
      hospitalId: 'hospital-a', userId: 'user-a', status: 'ACTIVE', revokedAt: null, hospital: { status: 'ACTIVE' },
    } }));
    expect(request.tenant.hospitalId).toBe('hospital-a');
  });

  it('denies permissions missing from tenant-scoped roles', async () => {
    reflector.getAllAndOverride.mockReturnValue(['catalog.write']);
    prisma.hospitalMembership.findMany.mockResolvedValue([]);
    await expect(guard.canActivate(context({ headers: { 'x-hospital-id': 'hospital-a' }, user: { sub: 'user-a' } })))
      .rejects.toBeInstanceOf(ForbiddenException);
  });
});
