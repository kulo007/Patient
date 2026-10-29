import { Controller, Get, Param, Query, Request, UseGuards } from '@nestjs/common';
import { HealthRecordsService } from './health-records.service.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';
import { HealthRecordListQueryDto } from './dto/health-record-query.dto.js';

@Controller('health-records')
@UseGuards(HospitalPatientGuard)
export class HealthRecordsController {
  constructor(private readonly recordsService: HealthRecordsService) {}

  @Get()
  async findAll(@Request() req: any, @Query() query: HealthRecordListQueryDto) {
    return this.recordsService.findAllForPatient(req.tenant.patientId, req.tenant.hospitalId, query.page, query.limit);
  }

  @Get('vitals')
  async findVitals(@Request() req: any) {
    return this.recordsService.findVitalsForPatient(req.tenant.patientId, req.tenant.hospitalId);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.recordsService.findOneForPatient(req.tenant.patientId, req.tenant.hospitalId, id, req.user?.sub);
  }
}

