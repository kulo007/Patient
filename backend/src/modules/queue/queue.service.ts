import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class QueueService {
  constructor(private readonly prisma: PrismaService) {}

  async getStatus(patientId: string, hospitalId: string, appointmentId: string) {
    const token = await this.prisma.queueToken.findFirst({
      where: {
        appointmentId, patientId, hospitalId,
        doctor: { hospitalId },
        appointment: { hospitalId, patientId, doctor: { hospitalId } },
      },
      include: { doctor: true, hospital: true },
    });
    if (!token) throw new NotFoundException('Queue status not found');
    return {
      appointmentId,
      myTokenNumber: token.tokenNumber,
      currentlyServing: token.currentlyServing,
      tokensAhead: token.patientsAhead,
      estimatedWaitMinutes: token.estimatedWaitMinutes,
      doctorName: token.doctor.name,
      doctorSpecialty: token.doctor.specialty,
      clinicName: token.hospital.name,
      acknowledgedAt: token.acknowledgedAt,
    };
  }

  async acknowledgeDelay(patientId: string, hospitalId: string, appointmentId: string) {
    const result = await this.prisma.queueToken.updateMany({
      where: { appointmentId, patientId, hospitalId },
      data: { acknowledgedAt: new Date() },
    });
    if (!result.count) throw new NotFoundException('Queue status not found');
    return { appointmentId, acknowledged: true };
  }
}
