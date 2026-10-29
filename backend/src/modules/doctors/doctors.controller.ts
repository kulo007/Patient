import { Controller, Get, Query, Param, Request, UseGuards } from '@nestjs/common';
import { DoctorsService } from './doctors.service.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';
import { DoctorQueryDto, DoctorSlotsQueryDto } from './dto/doctor-query.dto.js';

@Controller('doctors')
@UseGuards(HospitalPatientGuard)
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  async findAll(@Request() req: { tenant: { hospitalId: string } }, @Query() query: DoctorQueryDto) {
    return this.doctorsService.findAll(req.tenant.hospitalId, query.search?.trim(), query.specialty?.trim(), query.page, query.limit, query.sortOrder);
  }

  @Get(':id')
  async findOne(@Request() req: { tenant: { hospitalId: string } }, @Param('id') id: string) {
    return this.doctorsService.findOne(req.tenant.hospitalId, id);
  }

  @Get(':id/slots')
  async findAvailableSlots(
    @Request() req: { tenant: { hospitalId: string } },
    @Param('id') id: string,
    @Query() query: DoctorSlotsQueryDto,
  ) {
    return this.doctorsService.findAvailableSlots(req.tenant.hospitalId, id, query.date);
  }
}
