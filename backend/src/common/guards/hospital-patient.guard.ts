import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class HospitalPatientGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const hospitalId = request.headers['x-hospital-id'];
    if (typeof hospitalId !== 'string' || hospitalId.length > 191) throw new UnauthorizedException('Hospital context required');
    const patient = await this.prisma.patient.findUnique({ where: { userId: request.user.sub }, select: { id: true } });
    if (!patient) throw new ForbiddenException('Patient profile required');
    const membership = await this.prisma.patientHospitalMembership.findFirst({
      where: { hospitalId, patientId: patient.id, status: 'ACTIVE', revokedAt: null, hospital: { status: 'ACTIVE' } },
      select: { id: true, hospitalId: true, patientId: true },
    });
    if (!membership) throw new ForbiddenException('Active patient membership required');
    request.tenant = { hospitalId, patientId: patient.id, patientMembershipId: membership.id };
    return true;
  }
}
