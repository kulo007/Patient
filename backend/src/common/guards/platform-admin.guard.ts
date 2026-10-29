import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PLATFORM_PERMISSIONS } from '../decorators/platform-permissions.decorator.js';

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService, private readonly reflector?: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const assignments = await this.prisma.platformRoleAssignment.findMany({
      where: {
        userId: request.user.sub,
        revokedAt: null,
        role: { scope: 'PLATFORM', deletedAt: null },
      },
      include: {
        role: {
          include: {
            permissions: {
              where: { revokedAt: null },
              include: { permission: true },
            },
          },
        },
      },
    });

    if (assignments.length === 0) throw new ForbiddenException('Platform administrator access required');

    const roles = new Set<string>();
    const permissions = new Set<string>();

    for (const a of assignments) {
      if (a.role?.key) {
        roles.add(a.role.key);
      }
      if (Array.isArray(a.role?.permissions)) {
        for (const p of a.role.permissions) {
          if (p.permission?.scope === 'PLATFORM' && p.permission?.key) {
            permissions.add(p.permission.key);
          }
        }
      }
    }

    // Check specific required platform permissions if decorator is set
    const required = this.reflector?.getAllAndOverride<string[]>(PLATFORM_PERMISSIONS, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Super Admin has unrestricted platform access
    if (required?.length && !roles.has('SUPER_ADMIN')) {
      if (!required.every((p) => permissions.has(p))) {
        throw new ForbiddenException('Insufficient platform permissions');
      }
    }

    request.platform = {
      roles: [...roles],
      permissions: [...permissions],
      isSuperAdmin: roles.has('SUPER_ADMIN'),
    };
    return true;
  }
}
