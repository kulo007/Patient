import { Module } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { HospitalAdminController, HospitalIdentityController, PlatformHospitalsController, PlatformIdentityController, StaffInvitationController } from './admin.controller.js';
import { HospitalAccessGuard } from '../../common/guards/hospital-access.guard.js';
import { PlatformAdminGuard } from '../../common/guards/platform-admin.guard.js';

@Module({
  controllers: [PlatformHospitalsController, PlatformIdentityController, HospitalAdminController, HospitalIdentityController, StaffInvitationController],
  providers: [AdminService, HospitalAccessGuard, PlatformAdminGuard],
})
export class AdminModule {}
