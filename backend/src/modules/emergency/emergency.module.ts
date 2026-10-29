import { Module } from '@nestjs/common';
import { EmergencyController } from './emergency.controller.js';
import { EmergencyService } from './emergency.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [EmergencyController],
  providers: [EmergencyService, HospitalPatientGuard],
  exports: [EmergencyService],
})
export class EmergencyModule {}
