import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class HealthRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllForPatient(patientId: string, hospitalId: string, page = 1, limit = 20) {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) ? Math.max(1, Math.min(100, limit)) : 20;
    const where = { patientId, hospitalId };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.healthRecord.count({ where }),
      this.prisma.healthRecord.findMany({
        where,
        select: {
          id: true, title: true, category: true, doctorName: true, hospitalName: true,
          date: true, fileFormat: true, fileSize: true, summaryNote: true,
          isAbhaSynced: true, createdAt: true,
        },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
    ]);
    return { items, page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) };
  }

  findVitalsForPatient(patientId: string, hospitalId: string) {
    return this.prisma.healthVital.findMany({
      where: { patientId, hospitalId },
      orderBy: [{ lastUpdated: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    });
  }

  async findOneForPatient(patientId: string, hospitalId: string, id: string, accessorUserId?: string) {
    const record = await this.prisma.healthRecord.findFirst({
      where: { id, patientId, hospitalId },
    });
    if (!record) {
      throw new (await import('@nestjs/common')).NotFoundException('Medical record not found');
    }
    if (accessorUserId && 'medicalRecordAccessLog' in this.prisma && typeof (this.prisma as any).medicalRecordAccessLog?.create === 'function') {
      await (this.prisma as any).medicalRecordAccessLog.create({
        data: {
          healthRecordId: record.id,
          patientId,
          accessorUserId,
          accessType: 'VIEW',
          purpose: 'Patient medical portal access',
        },
      }).catch(() => undefined);
    }
    return record;
  }
}

