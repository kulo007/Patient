import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class HospitalsService {
  constructor(private readonly prisma: PrismaService) {}

  listActive() {
    return this.prisma.hospital.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true, name: true, address: true, latitude: true, longitude: true, contactPhone: true, isAvailable24x7: true },
      orderBy: { name: 'asc' },
      take: 100,
    });
  }

  async requestMembership(userId: string, hospitalId: string) {
    const [patient, hospital] = await Promise.all([
      this.prisma.patient.findUnique({ where: { userId }, select: { id: true } }),
      this.prisma.hospital.findFirst({ where: { id: hospitalId, status: 'ACTIVE' }, select: { id: true } }),
    ]);
    if (!hospital) throw new NotFoundException('Hospital not found');
    if (!patient) throw new UnprocessableEntityException('Complete your patient profile before requesting hospital membership');
    const existing = await this.prisma.patientHospitalMembership.findUnique({
      where: { hospitalId_patientId: { hospitalId, patientId: patient.id } },
      select: { id: true, hospitalId: true, status: true, createdAt: true },
    });
    if (existing && existing.status !== 'REVOKED') return existing;
    if (existing) {
      return this.prisma.patientHospitalMembership.update({
        where: { id: existing.id },
        data: { status: 'PENDING', revokedAt: null, joinedAt: null, verifiedAt: null },
        select: { id: true, hospitalId: true, status: true, createdAt: true },
      });
    }
    return this.prisma.patientHospitalMembership.create({
      data: { hospitalId, patientId: patient.id, status: 'PENDING' },
      select: { id: true, hospitalId: true, status: true, createdAt: true },
    });
  }

  async listMyMemberships(userId: string) {
    const patient = await this.prisma.patient.findUnique({ where: { userId }, select: { id: true } });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.prisma.patientHospitalMembership.findMany({
      where: { patientId: patient.id },
      select: { id: true, hospitalId: true, status: true, joinedAt: true, hospital: { select: { name: true, status: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
