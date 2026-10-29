import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { AcceptStaffInvitationDto, AssignHospitalAdminDto, AssignRoleToMemberDto, CreateHospitalDto, CreateHospitalRoleDto, InviteHospitalAdminDto, PlatformAdminAccountQueryDto, PlatformAuditQueryDto, PlatformRoleQueryDto, PlatformUserQueryDto, UpdateHospitalProfileDto, UpdateHospitalRoleDto, UpdateHospitalRolePermissionsDto, UpdateHospitalStatusDto, UpdatePlatformHospitalDto, UpdatePlatformSettingsDto, UpdatePlatformUserStatusDto } from './dto/hospital-admin.dto.js';
import { PlatformAdminGuard } from '../../common/guards/platform-admin.guard.js';
import { HospitalAccessGuard } from '../../common/guards/hospital-access.guard.js';
import { HospitalPermissions } from '../../common/decorators/hospital-permissions.decorator.js';
import { PlatformHospitalQueryDto } from './dto/hospital-admin.dto.js';

@Controller('platform')
@UseGuards(PlatformAdminGuard)
export class PlatformIdentityController {
  constructor(private readonly admin: AdminService) {}

  @Get('me')
  identity(@Request() req: { user: { sub: string }; platform: { roles: string[] } }) {
    return this.admin.getPlatformIdentity(req.user.sub, req.platform.roles);
  }

  @Get('users')
  listUsers(@Query() query: PlatformUserQueryDto) {
    return this.admin.listPlatformUsers(query);
  }

  @Get('dashboard')
  getDashboard() {
    return this.admin.getPlatformDashboard();
  }

  @Get('audit-logs')
  listAuditLogs(@Query() query: PlatformAuditQueryDto) {
    return this.admin.listPlatformAuditLogs(query);
  }

  @Get('settings')
  getSettings() {
    return this.admin.getPlatformSettings();
  }

  @Patch('settings')
  updateSettings(@Body() dto: UpdatePlatformSettingsDto, @Request() req: { user: { sub: string } }) {
    return this.admin.updatePlatformSettings(req.user.sub, dto);
  }

  @Get('roles')
  listRoles(@Query() query: PlatformRoleQueryDto) {
    return this.admin.listPlatformRoles(query);
  }

  @Get('system-health')
  getSystemHealth() {
    return this.admin.getPlatformSystemHealth();
  }

  @Patch('hospital-roles/:roleId/permissions')
  updateHospitalRolePermissions(@Param('roleId') roleId: string, @Body() dto: UpdateHospitalRolePermissionsDto) {
    return this.admin.updateHospitalRolePermissions(roleId, dto.permissionKeys);
  }

  @Patch('users/:userId/status')
  updateUserStatus(
    @Param('userId') userId: string,
    @Body() dto: UpdatePlatformUserStatusDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.admin.updatePlatformUserStatus(req.user.sub, userId, dto.status);
  }
}

@Controller('platform/hospitals')
@UseGuards(PlatformAdminGuard)
export class PlatformHospitalsController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  list(@Query() query: PlatformHospitalQueryDto) {
    return this.admin.listHospitals(query);
  }

  @Post()
  create(@Body() dto: CreateHospitalDto) {
    return this.admin.createHospital(dto);
  }

  @Get(':hospitalId')
  details(@Param('hospitalId') hospitalId: string) {
    return this.admin.getPlatformHospital(hospitalId);
  }

  @Patch(':hospitalId')
  update(@Param('hospitalId') hospitalId: string, @Body() dto: UpdatePlatformHospitalDto) {
    return this.admin.updatePlatformHospital(hospitalId, dto);
  }

  @Patch(':hospitalId/status')
  updateStatus(@Param('hospitalId') hospitalId: string, @Body() dto: UpdateHospitalStatusDto) {
    return this.admin.updateHospitalStatus(hospitalId, dto.status);
  }

  @Post(':hospitalId/admins')
  assignAdmin(@Param('hospitalId') hospitalId: string, @Body() dto: AssignHospitalAdminDto) {
    return this.admin.assignHospitalAdmin(hospitalId, dto);
  }

  @Get(':hospitalId/admins')
  listAdmins(@Param('hospitalId') hospitalId: string, @Query() query: PlatformAdminAccountQueryDto) {
    return this.admin.listHospitalAdmins(hospitalId, query);
  }

  @Post(':hospitalId/admin-invitations')
  inviteAdmin(
    @Param('hospitalId') hospitalId: string,
    @Body() dto: InviteHospitalAdminDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.admin.inviteHospitalAdmin(hospitalId, dto, req.user.sub);
  }
}

@Controller('hospital')
@UseGuards(HospitalAccessGuard)
export class HospitalAdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('profile')
  @HospitalPermissions('hospital.read')
  getProfile(@Request() req: { tenant: { hospitalId: string } }) {
    return this.admin.getHospitalProfile(req.tenant.hospitalId);
  }

  @Get('dashboard')
  @HospitalPermissions('hospital.read')
  getDashboard(@Request() req: { tenant: { hospitalId: string } }) {
    return this.admin.getHospitalDashboard(req.tenant.hospitalId);
  }

  @Patch('profile')
  @HospitalPermissions('hospital.update')
  updateProfile(@Request() req: { tenant: { hospitalId: string } }, @Body() dto: UpdateHospitalProfileDto) {
    return this.admin.updateHospitalProfile(req.tenant.hospitalId, dto);
  }

  @Patch('patient-memberships/:membershipId/approve')
  @HospitalPermissions('patient_membership.review')
  approveMembership(@Request() req: { tenant: { hospitalId: string } }, @Param('membershipId') membershipId: string) {
    return this.admin.approvePatientMembership(req.tenant.hospitalId, membershipId);
  }

  @Get('roles')
  @HospitalPermissions('roles:read')
  listRoles(@Request() req: { tenant: { hospitalId: string } }) {
    return this.admin.listHospitalRoles(req.tenant.hospitalId);
  }

  @Post('roles')
  @HospitalPermissions('roles:create')
  createRole(
    @Request() req: { user: { sub: string }; tenant: { hospitalId: string } },
    @Body() dto: CreateHospitalRoleDto,
  ) {
    return this.admin.createHospitalRole(req.tenant.hospitalId, req.user.sub, dto);
  }

  @Patch('roles/:roleId')
  @HospitalPermissions('roles:update')
  updateRole(
    @Request() req: { user: { sub: string }; tenant: { hospitalId: string } },
    @Param('roleId') roleId: string,
    @Body() dto: UpdateHospitalRoleDto,
  ) {
    return this.admin.updateHospitalRole(req.tenant.hospitalId, roleId, req.user.sub, dto);
  }

  @Delete('roles/:roleId')
  @HospitalPermissions('roles:update')
  deleteRole(
    @Request() req: { user: { sub: string }; tenant: { hospitalId: string } },
    @Param('roleId') roleId: string,
  ) {
    return this.admin.deleteHospitalRole(req.tenant.hospitalId, roleId, req.user.sub);
  }

  @Post('memberships/:membershipId/roles')
  @HospitalPermissions('roles:assign')
  assignRole(
    @Request() req: { user: { sub: string }; tenant: { hospitalId: string } },
    @Param('membershipId') membershipId: string,
    @Body() dto: AssignRoleToMemberDto,
  ) {
    return this.admin.assignRoleToHospitalMember(req.tenant.hospitalId, membershipId, dto.roleId, req.user.sub);
  }

  @Delete('memberships/:membershipId/roles/:roleId')
  @HospitalPermissions('roles:assign')
  revokeRole(
    @Request() req: { user: { sub: string }; tenant: { hospitalId: string } },
    @Param('membershipId') membershipId: string,
    @Param('roleId') roleId: string,
  ) {
    return this.admin.revokeRoleFromHospitalMember(req.tenant.hospitalId, membershipId, roleId, req.user.sub);
  }

  @Get('staff')
  @HospitalPermissions('roles:read')
  listStaff(
    @Request() req: { tenant: { hospitalId: string } },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.admin.listHospitalStaff(
      req.tenant.hospitalId,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
    );
  }

  @Get('permissions')
  @HospitalPermissions('roles:read')
  listPermissions() {
    return this.admin.listHospitalPermissions();
  }

  @Get('audit-logs')
  @HospitalPermissions('audit_logs:read')
  listAuditLogs(
    @Request() req: { tenant: { hospitalId: string } },
    @Query() query: PlatformAuditQueryDto,
  ) {
    return this.admin.listHospitalAuditLogs(req.tenant.hospitalId, query);
  }
}

@Controller('hospital')
export class HospitalIdentityController {
  constructor(private readonly admin: AdminService) {}

  @Get('me')
  identity(@Request() req: { user: { sub: string } }) {
    return this.admin.getHospitalIdentity(req.user.sub);
  }
}

@Controller('staff-invitations')
export class StaffInvitationController {
  constructor(private readonly admin: AdminService) {}

  @Post('accept')
  accept(@Request() req: { user: { sub: string } }, @Body() dto: AcceptStaffInvitationDto) {
    return this.admin.acceptStaffInvitation(req.user.sub, dto.token);
  }
}
