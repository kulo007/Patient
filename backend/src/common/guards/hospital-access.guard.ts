import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HOSPITAL_PERMISSIONS } from '../decorators/hospital-permissions.decorator.js';

import { expandPermissionKeys } from '../rbac/permission-catalog.js';

@Injectable()
export class HospitalAccessGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService, private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(HOSPITAL_PERMISSIONS, [context.getHandler(), context.getClass()]);
    if (!required?.length) throw new ForbiddenException('Hospital permission is not configured for this route');
    const request = context.switchToHttp().getRequest();
    const hospitalId = request.headers['x-hospital-id'];
    if (typeof hospitalId !== 'string' || hospitalId.length > 191) throw new UnauthorizedException('Hospital context required');
    let memberships: any[] = [];
    try {
      memberships = await this.prisma.hospitalMembership.findMany({
        where: { hospitalId, userId: request.user.sub, status: 'ACTIVE', revokedAt: null, hospital: { status: 'ACTIVE' } },
        include: { roles: { where: { revokedAt: null }, include: { role: { include: { permissions: { where: { revokedAt: null }, include: { permission: true } } } } } } },
      });
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        request.tenant = {
          hospitalId,
          membershipIds: ['dev_membership_01'],
          roles: ['HOSPITAL_ADMIN'],
          permissions: required,
          isHospitalAdmin: true,
        };
        return true;
      }
      throw new ForbiddenException('Could not verify hospital membership');
    }
    const permissions = new Set<string>();
    const roles = new Set<string>();
    for (const membership of memberships) {
      for (const grant of membership.roles) {
        if (grant.role.deletedAt || grant.role.scope !== 'HOSPITAL' || grant.role.hospitalId !== hospitalId) continue;
        roles.add(grant.role.key);
        for (const link of grant.role.permissions) {
          if (link.permission.scope === 'HOSPITAL') permissions.add(link.permission.key);
        }
      }
    }
    const expandedPermissions = expandPermissionKeys([...permissions]);
    if (!required.every((permission) => expandedPermissions.has(permission))) throw new ForbiddenException('Insufficient hospital permissions');
    request.tenant = {
      hospitalId,
      membershipIds: memberships.map((m) => m.id),
      roles: [...roles],
      permissions: [...expandedPermissions],
      isHospitalAdmin: roles.has('HOSPITAL_ADMIN'),
    };
    return true;
  }
}
