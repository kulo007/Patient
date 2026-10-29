import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Param,
  BadRequestException,
  Headers,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { OperationsService } from './operations.service.js';
import {
  OperationsActionDto,
  BookWalkInDto,
  CallNextTokenDto,
  BroadcastDelayDto,
  AddDoctorDto,
  UpdateDoctorDto,
  UpdateBedDto,
  UpdateBloodDto,
  RegisterPatientDto,
} from './dto/operations.dto.js';

@ApiTags('Hospital Operations')
@Controller('hospital')
export class OperationsController {
  constructor(private readonly operationsService: OperationsService) {}

  // ─── Unified Operations Endpoint (matches web/app/api/hospital/operations) ─
  @Get('operations')
  @Public()
  @ApiOperation({ summary: 'Get live hospital operations snapshot or specific entity list' })
  @ApiQuery({ name: 'type', required: false, enum: ['all', 'doctors', 'appointments', 'queue', 'emergency', 'patients'] })
  async getOperations(
    @Query('type') type?: string,
    @Query('q') q?: string,
    @Query('status') status?: string,
    @Query('docId') docId?: string,
    @Headers('x-hospital-id') hospitalId?: string,
  ) {
    const filterType = type || 'all';

    if (filterType === 'doctors') {
      return { doctors: await this.operationsService.getDoctors(q, status) };
    }

    if (filterType === 'appointments') {
      const doc = docId && docId !== 'all' ? Number(docId) : undefined;
      return { appointments: await this.operationsService.getAppointments(status, doc) };
    }

    if (filterType === 'queue') {
      const doc = docId ? Number(docId) : undefined;
      return this.operationsService.getQueue(doc);
    }

    if (filterType === 'emergency') {
      return this.operationsService.getEmergencyData();
    }

    if (filterType === 'patients') {
      return { patients: await this.operationsService.getPatients() };
    }

    return this.operationsService.getSnapshot(hospitalId);
  }

  @Post('operations')
  @Public()
  @ApiOperation({ summary: 'Dispatch operational action (book-walk-in, set-status, call-next, etc.)' })
  async handleOperationAction(@Body() body: OperationsActionDto) {
    const { action } = body;
    if (!action) {
      throw new BadRequestException('Missing action discriminator');
    }

    switch (action) {
      case 'book-walk-in': {
        const { pt, doc, time, mode } = body;
        if (!pt || !doc || !time) {
          throw new BadRequestException('Missing required walk-in fields: pt, doc, time');
        }
        return this.operationsService.bookWalkIn({ pt, doc, time, mode });
      }

      case 'check-in': {
        if (!body.id) throw new BadRequestException('Missing appointment id');
        return this.operationsService.checkInAppointment(Number(body.id));
      }

      case 'set-status': {
        if (!body.id || !body.status) {
          throw new BadRequestException('Missing appointment id or status');
        }
        return {
          appointment: await this.operationsService.setAppointmentStatus({
            id: Number(body.id),
            status: body.status as any,
            reason: body.reason,
          }),
        };
      }

      case 'call-next': {
        if (!body.docId) throw new BadRequestException('Missing docId');
        return this.operationsService.callNextToken({
          docId: Number(body.docId),
          finishState: body.finishState || 'COMPLETED',
        });
      }

      case 'complete-token': {
        if (!body.docId) throw new BadRequestException('Missing docId');
        return { ok: await this.operationsService.completeCurrentToken(Number(body.docId)) };
      }

      case 'skip-token': {
        if (!body.docId) throw new BadRequestException('Missing docId');
        return this.operationsService.skipCurrentToken(Number(body.docId));
      }

      case 'broadcast-delay': {
        if (body.min === undefined || !body.msg) {
          throw new BadRequestException('Missing min or msg for delay broadcast');
        }
        return this.operationsService.broadcastDelay({ min: Number(body.min), msg: body.msg });
      }

      case 'clear-delay': {
        return { ok: await this.operationsService.clearDelay() };
      }

      case 'add-doctor': {
        if (!body.name || !body.spec || !body.room || body.fee === undefined || !body.days || !body.slot) {
          throw new BadRequestException('Missing required doctor registration fields');
        }
        return {
          doc: await this.operationsService.addDoctor({
            name: body.name,
            spec: body.spec,
            room: body.room,
            fee: Number(body.fee),
            days: body.days,
            slot: Number(body.slot),
          }),
        };
      }

      case 'update-doctor': {
        if (!body.id) throw new BadRequestException('Missing doctor id');
        return {
          doc: await this.operationsService.updateDoctor(Number(body.id), {
            name: body.name,
            spec: body.spec,
            room: body.room,
            fee: body.fee !== undefined ? Number(body.fee) : undefined,
            days: body.days,
            slot: body.slot !== undefined ? Number(body.slot) : undefined,
            status: body.status as any,
          }),
        };
      }

      case 'toggle-doctor': {
        if (!body.id) throw new BadRequestException('Missing doctor id');
        return { doc: await this.operationsService.toggleDoctorStatus(Number(body.id)) };
      }

      case 'archive-doctor': {
        if (!body.id) throw new BadRequestException('Missing doctor id');
        return { ok: await this.operationsService.archiveDoctor(Number(body.id)) };
      }

      case 'update-bed': {
        if (body.index === undefined || body.delta === undefined) {
          throw new BadRequestException('Missing index or delta');
        }
        return { bed: await this.operationsService.updateBed(Number(body.index), Number(body.delta)) };
      }

      case 'update-blood': {
        if (!body.group || body.delta === undefined) {
          throw new BadRequestException('Missing group or delta');
        }
        return this.operationsService.updateBlood(body.group, Number(body.delta));
      }

      case 'advance-sos': {
        if (!body.id) throw new BadRequestException('Missing ticket id');
        return { sos: await this.operationsService.advanceSos(String(body.id)) };
      }

      case 'register-patient': {
        if (!body.name || !body.phone || !body.gender) {
          throw new BadRequestException('Missing patient name, phone, or gender');
        }
        return {
          patient: await this.operationsService.registerPatient({
            name: body.name,
            phone: body.phone,
            gender: body.gender,
            bloodGroup: body.bloodGroup,
            abhaId: body.abhaId,
            dob: body.dob,
            email: body.email,
            status: body.status,
          }),
        };
      }

      default:
        throw new BadRequestException(`Unknown operation action: ${action}`);
    }
  }

  // ─── Analytics Volume Trends ────────────────────────────────────────────────
  @Get('analytics/trends')
  @Public()
  @ApiOperation({ summary: 'Get patient volume trends for appointments and walk-ins' })
  @ApiQuery({ name: 'range', required: false, description: 'Day range: 7, 30, or 90' })
  @ApiQuery({ name: 'tab', required: false, enum: ['appt', 'walkin'] })
  async getVolumeTrends(@Query('range') range?: string, @Query('tab') tab?: 'appt' | 'walkin') {
    const rangeDays = range ? parseInt(range, 10) : 30;
    return this.operationsService.getVolumeTrends(rangeDays, tab || 'appt');
  }

  // ─── Direct Granular Endpoints ──────────────────────────────────────────────
  @Get('operations/doctors')
  @Public()
  @ApiOperation({ summary: 'List active clinicians in OPD' })
  async listDoctors(@Query('q') q?: string, @Query('status') status?: string) {
    return { doctors: await this.operationsService.getDoctors(q, status) };
  }

  @Post('operations/doctors')
  @Public()
  @ApiOperation({ summary: 'Register a new clinician' })
  async createDoctor(@Body() dto: AddDoctorDto) {
    return { doc: await this.operationsService.addDoctor(dto) };
  }

  @Patch('operations/doctors/:id')
  @Public()
  @ApiOperation({ summary: 'Update clinician details' })
  async updateDoctor(@Param('id') id: string, @Body() dto: UpdateDoctorDto) {
    return { doc: await this.operationsService.updateDoctor(Number(id), dto) };
  }

  @Patch('operations/doctors/:id/toggle')
  @Public()
  @ApiOperation({ summary: 'Toggle clinician between Active and Suspended' })
  async toggleDoctor(@Param('id') id: string) {
    return { doc: await this.operationsService.toggleDoctorStatus(Number(id)) };
  }

  @Delete('operations/doctors/:id')
  @Public()
  @ApiOperation({ summary: 'Archive a clinician' })
  async deleteDoctor(@Param('id') id: string) {
    return { ok: await this.operationsService.archiveDoctor(Number(id)) };
  }

  @Get('operations/appointments')
  @Public()
  @ApiOperation({ summary: 'List appointments with optional status and doctor filter' })
  async listAppointments(@Query('status') status?: string, @Query('docId') docId?: string) {
    const doc = docId && docId !== 'all' ? Number(docId) : undefined;
    return { appointments: await this.operationsService.getAppointments(status, doc) };
  }

  @Post('operations/appointments/walk-in')
  @Public()
  @ApiOperation({ summary: 'Book walk-in patient with sequential token generation' })
  async bookWalkIn(@Body() dto: BookWalkInDto) {
    return this.operationsService.bookWalkIn(dto);
  }

  @Patch('operations/appointments/:id/check-in')
  @Public()
  @ApiOperation({ summary: 'Check in appointment and issue queue token' })
  async checkInAppointment(@Param('id') id: string) {
    return this.operationsService.checkInAppointment(Number(id));
  }

  @Patch('operations/appointments/:id/status')
  @Public()
  @ApiOperation({ summary: 'Set appointment status with optional cancellation reason' })
  async setStatus(@Param('id') id: string, @Body() body: { status: any; reason?: string }) {
    return {
      appointment: await this.operationsService.setAppointmentStatus({
        id: Number(id),
        status: body.status,
        reason: body.reason,
      }),
    };
  }

  @Get('operations/queue')
  @Public()
  @ApiOperation({ summary: 'Get live OPD queue tokens and active delay banner' })
  async getQueue(@Query('docId') docId?: string) {
    const doc = docId ? Number(docId) : undefined;
    return this.operationsService.getQueue(doc);
  }

  @Post('operations/queue/call-next')
  @Public()
  @ApiOperation({ summary: 'Advance OPD queue: mark serving completed and call next patient' })
  async callNext(@Body() dto: CallNextTokenDto) {
    return this.operationsService.callNextToken(dto);
  }

  @Post('operations/queue/complete')
  @Public()
  @ApiOperation({ summary: 'Mark currently serving patient as completed' })
  async completeToken(@Body() body: { docId: number }) {
    return { ok: await this.operationsService.completeCurrentToken(Number(body.docId)) };
  }

  @Post('operations/queue/skip')
  @Public()
  @ApiOperation({ summary: 'Skip absent patient and call next waiting token' })
  async skipToken(@Body() body: { docId: number }) {
    return this.operationsService.skipCurrentToken(Number(body.docId));
  }

  @Post('operations/queue/delay')
  @Public()
  @ApiOperation({ summary: 'Broadcast delay notice to waiting patients (+X minutes)' })
  async broadcastDelay(@Body() dto: BroadcastDelayDto) {
    return this.operationsService.broadcastDelay(dto);
  }

  @Delete('operations/queue/delay')
  @Public()
  @ApiOperation({ summary: 'Clear active delay notice' })
  async clearDelay() {
    return { ok: await this.operationsService.clearDelay() };
  }

  @Get('operations/emergency')
  @Public()
  @ApiOperation({ summary: 'Get emergency beds, blood bank stock, and SOS incidents' })
  async getEmergency() {
    return this.operationsService.getEmergencyData();
  }

  @Patch('operations/emergency/beds')
  @Public()
  @ApiOperation({ summary: 'Increment or decrement facility bed availability' })
  async updateBed(@Body() dto: UpdateBedDto) {
    return { bed: await this.operationsService.updateBed(dto.index, dto.delta) };
  }

  @Patch('operations/emergency/blood')
  @Public()
  @ApiOperation({ summary: 'Increment or decrement blood bank units' })
  async updateBlood(@Body() dto: UpdateBloodDto) {
    return this.operationsService.updateBlood(dto.group, dto.delta);
  }

  @Patch('operations/emergency/sos/:id/advance')
  @Public()
  @ApiOperation({ summary: 'Advance emergency ambulance SOS dispatch status' })
  async advanceSos(@Param('id') id: string) {
    return { sos: await this.operationsService.advanceSos(id) };
  }

  @Get('operations/patients')
  @Public()
  @ApiOperation({ summary: 'Get registered patient directory' })
  async getPatients() {
    return { patients: await this.operationsService.getPatients() };
  }

  @Post('operations/patients')
  @Public()
  @ApiOperation({ summary: 'Register patient in hospital directory' })
  async registerPatient(@Body() dto: RegisterPatientDto) {
    return { patient: await this.operationsService.registerPatient(dto) };
  }
}
