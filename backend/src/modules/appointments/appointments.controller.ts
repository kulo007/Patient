import { Controller, Get, Post, Body, UseGuards, Request, Param, Patch, Query } from '@nestjs/common';
import { AppointmentsService } from './appointments.service.js';
import { AppointmentListQueryDto, CreateAppointmentDto } from './dto/appointment.dto.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Controller('appointments')
@UseGuards(HospitalPatientGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  async create(@Request() req: any, @Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(req.tenant.patientId, req.tenant.hospitalId, dto);
  }

  @Get()
  async findAllForPatient(@Request() req: any, @Query() query: AppointmentListQueryDto) {
    return this.appointmentsService.findAllForPatient(req.tenant.patientId, req.tenant.hospitalId, query.page, query.limit, query.sortOrder);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.appointmentsService.findOne(req.tenant.patientId, req.tenant.hospitalId, id);
  }

  @Patch(':id/cancel')
  async cancel(@Request() req: any, @Param('id') id: string) {
    return this.appointmentsService.cancel(req.tenant.patientId, req.tenant.hospitalId, id);
  }
}
