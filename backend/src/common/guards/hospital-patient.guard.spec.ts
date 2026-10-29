import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { HospitalPatientGuard } from './hospital-patient.guard.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('HospitalPatientGuard', () => {
  const prisma = {
    patient: { findUnique: jest.fn() },
    patientHospitalMembership: { findFirst: jest.fn() },
  };
  const guard = new HospitalPatientGuard(prisma as unknown as PrismaService);
  const context = (request: unknown) => ({ switchToHttp: () => ({ getRequest: () => request }) }) as ExecutionContext;

  beforeEach(() => jest.clearAllMocks());

  it('resolves tenant membership from authenticated user and selected hospital', async () => {
    const request: any = { headers: { 'x-hospital-id': 'hospital-a' }, user: { sub: 'user-a' } };
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue({ id: 'membership-a', hospitalId: 'hospital-a', patientId: 'patient-a' });
    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(prisma.patientHospitalMembership.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: {
      hospitalId: 'hospital-a', patientId: 'patient-a', status: 'ACTIVE', revokedAt: null, hospital: { status: 'ACTIVE' },
    } }));
    expect(request.tenant).toEqual({ hospitalId: 'hospital-a', patientId: 'patient-a', patientMembershipId: 'membership-a' });
  });

  it('denies cross-hospital access when there is no active membership', async () => {
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(context({ headers: { 'x-hospital-id': 'hospital-b' }, user: { sub: 'user-a' } })))
      .rejects.toBeInstanceOf(ForbiddenException);
  });
});
