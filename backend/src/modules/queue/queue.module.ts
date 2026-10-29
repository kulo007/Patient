import { Module } from '@nestjs/common';
import { QueueController } from './queue.controller.js';
import { QueueService } from './queue.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [QueueController],
  providers: [QueueService, HospitalPatientGuard],
  exports: [QueueService],
})
export class QueueModule {}
