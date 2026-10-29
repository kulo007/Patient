import { Controller, Get, Param, Post, UseGuards, Request } from '@nestjs/common';
import { QueueService } from './queue.service.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Controller('queue')
@UseGuards(HospitalPatientGuard)
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get(':appointmentId')
  async getStatus(@Request() req: any, @Param('appointmentId') appointmentId: string) {
    return this.queueService.getStatus(req.tenant.patientId, req.tenant.hospitalId, appointmentId);
  }

  @Post(':appointmentId/acknowledge')
  async acknowledgeDelay(@Request() req: any, @Param('appointmentId') appointmentId: string) {
    return this.queueService.acknowledgeDelay(req.tenant.patientId, req.tenant.hospitalId, appointmentId);
  }
}
