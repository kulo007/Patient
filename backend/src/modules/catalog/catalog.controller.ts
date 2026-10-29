import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { HospitalAccessGuard } from '../../common/guards/hospital-access.guard.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';
import { HospitalPermissions } from '../../common/decorators/hospital-permissions.decorator.js';
import { CatalogService } from './catalog.service.js';
import { CatalogQueryDto, CreateServiceDto, CreateSlotDto, SpecialtyQueryDto, SpecialtyStatusDto, UpdateSpecialtyDto, UpsertNamedCatalogDto } from './dto/catalog.dto.js';

@Controller('hospital')
@UseGuards(HospitalAccessGuard)
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('departments')
  @HospitalPermissions('catalog.read')
  listDepartments(@Request() req: any, @Query() query: CatalogQueryDto) {
    return this.catalog.list(req.tenant.hospitalId, 'department', query.search, query.page, query.limit, query.sortOrder);
  }

  @Post('departments')
  @HospitalPermissions('catalog.write')
  createDepartment(@Request() req: any, @Body() dto: UpsertNamedCatalogDto) {
    return this.catalog.createNamed(req.tenant.hospitalId, 'department', dto);
  }

  @Delete('departments/:id')
  @HospitalPermissions('catalog.write')
  deactivateDepartment(@Request() req: any, @Param('id') id: string) {
    return this.catalog.deactivate(req.tenant.hospitalId, 'department', id);
  }

  @Get('specialties')
  @HospitalPermissions('catalog.read')
  listSpecialties(@Request() req: any, @Query() query: SpecialtyQueryDto) {
    return this.catalog.listSpecialties(req.tenant.hospitalId, query);
  }

  @Post('specialties')
  @HospitalPermissions('catalog.write')
  createSpecialty(@Request() req: any, @Body() dto: UpsertNamedCatalogDto) {
    return this.catalog.createSpecialty(req.tenant.hospitalId, dto.name, dto.code);
  }

  @Get('specialties/:id')
  @HospitalPermissions('catalog.read')
  getSpecialty(@Request() req: any, @Param('id') id: string) {
    return this.catalog.getSpecialty(req.tenant.hospitalId, id);
  }

  @Patch('specialties/:id')
  @HospitalPermissions('catalog.write')
  updateSpecialty(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateSpecialtyDto) {
    return this.catalog.updateSpecialty(req.tenant.hospitalId, id, dto);
  }

  @Patch('specialties/:id/status')
  @HospitalPermissions('catalog.write')
  setSpecialtyStatus(@Request() req: any, @Param('id') id: string, @Body() dto: SpecialtyStatusDto) {
    return this.catalog.setSpecialtyStatus(req.tenant.hospitalId, id, dto.status);
  }

  @Delete('specialties/:id')
  @HospitalPermissions('catalog.write')
  archiveSpecialty(@Request() req: any, @Param('id') id: string) {
    return this.catalog.archiveSpecialty(req.tenant.hospitalId, id);
  }


  @Get('services')
  @HospitalPermissions('catalog.read')
  listServices(@Request() req: any, @Query() query: CatalogQueryDto) {
    return this.catalog.list(req.tenant.hospitalId, 'service', query.search, query.page, query.limit, query.sortOrder);
  }

  @Post('services')
  @HospitalPermissions('catalog.write')
  createService(@Request() req: any, @Body() dto: CreateServiceDto) {
    return this.catalog.createService(req.tenant.hospitalId, dto);
  }

  @Post('doctors/:doctorId/slots')
  @HospitalPermissions('schedule.write')
  createSlot(@Request() req: any, @Param('doctorId') doctorId: string, @Body() dto: CreateSlotDto) {
    return this.catalog.createSlot(req.tenant.hospitalId, doctorId, dto);
  }

  @Delete('services/:id')
  @HospitalPermissions('catalog.write')
  deactivateService(@Request() req: any, @Param('id') id: string) {
    return this.catalog.deactivate(req.tenant.hospitalId, 'service', id);
  }
}

@Controller('catalog')
@UseGuards(HospitalPatientGuard)
export class PatientCatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('specialties')
  listPatientSpecialties(@Request() req: any, @Query() query: CatalogQueryDto) {
    return this.catalog.listPatientSpecialties(req.tenant.hospitalId, query);
  }

  @Get('departments')
  listPatientDepartments(@Request() req: any, @Query() query: CatalogQueryDto) {
    return this.catalog.list(req.tenant.hospitalId, 'department', query.search, query.page, query.limit, query.sortOrder);
  }

  @Get('services')
  listPatientServices(@Request() req: any, @Query() query: CatalogQueryDto) {
    return this.catalog.list(req.tenant.hospitalId, 'service', query.search, query.page, query.limit, query.sortOrder);
  }
}

