import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { EmergencyService } from './emergency.service.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';
import { EmergencySosDto } from './dto/emergency-sos.dto.js';

@Controller('emergency')
export class EmergencyController {
  constructor(private readonly emergencyService: EmergencyService) {}

  @Get('directory')
  @UseGuards(HospitalPatientGuard)
  async getDirectory(@Request() req: any) {
    return this.emergencyService.getDirectory(req.tenant.hospitalId);
  }

  @Post('sos')
  @UseGuards(HospitalPatientGuard)
  async triggerSos(@Request() req: any, @Body() body: EmergencySosDto) {
    return this.emergencyService.triggerSos(req.tenant.hospitalId, req.tenant.patientId, body.lat, body.lng);
  }
}
