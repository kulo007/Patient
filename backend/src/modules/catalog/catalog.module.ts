import { Module } from '@nestjs/common';
import { CatalogController, PatientCatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { HospitalAccessGuard } from '../../common/guards/hospital-access.guard.js';
import { HospitalPatientGuard } from '../../common/guards/hospital-patient.guard.js';

@Module({ controllers: [CatalogController, PatientCatalogController], providers: [CatalogService, HospitalAccessGuard, HospitalPatientGuard] })
export class CatalogModule {}
