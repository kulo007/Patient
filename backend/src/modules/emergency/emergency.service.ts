import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class EmergencyService {
  constructor(private readonly prisma: PrismaService) {}

  async getDirectory(hospitalId: string) {
    return this.prisma.emergencyService.findMany({
      where: { hospitalId, hospital: { status: 'ACTIVE' } },
      orderBy: [{ serviceType: 'asc' }, { name: 'asc' }],
    });
  }

  async triggerSos(_hospitalId: string, _patientId: string, _lat?: number, _lng?: number): Promise<never> {
    throw new ServiceUnavailableException('Emergency dispatch provider is not configured');
  }
}
