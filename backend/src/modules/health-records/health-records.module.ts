import { Module } from '@nestjs/common';
import { HealthRecordsController } from './health-records.controller.js';
import { HealthRecordsService } from './health-records.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [HealthRecordsController],
  providers: [HealthRecordsService, HospitalPatientGuard],
  exports: [HealthRecordsService],
})
export class HealthRecordsModule {}
