import { Module } from '@nestjs/common';
import { DoctorsController } from './doctors.controller.js';
import { DoctorsService } from './doctors.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Module({
  imports: [PrismaModule],
  controllers: [DoctorsController],
  providers: [DoctorsService, HospitalPatientGuard],
  exports: [DoctorsService],
})
export class DoctorsModule {}
