import { Controller, Get, Put, Body, Request } from '@nestjs/common';
import { PatientsService } from './patients.service.js';
import { UpdatePatientProfileDto } from './dto/patient.dto.js';

@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get('me')
  async getProfile(@Request() req: any) {
    return this.patientsService.getProfile(req.user.sub);
  }

  @Put('me')
  async updateProfile(@Request() req: any, @Body() dto: UpdatePatientProfileDto) {
    return this.patientsService.updateProfile(req.user.sub, dto);
  }
}
