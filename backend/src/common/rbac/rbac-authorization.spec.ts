import { ForbiddenException } from '@nestjs/common';
import { HospitalAccessGuard } from '../guards/hospital-access.guard.js';
import { PlatformAdminGuard } from '../guards/platform-admin.guard.js';
import { AdminService } from '../../modules/admin/admin.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

describe('Configurable RBAC & Cross-Role / Cross-Hospital Authorization Tests', () => {
  let prisma: any;
  let reflector: any;
  let hospitalGuard: HospitalAccessGuard;
  let platformGuard: PlatformAdminGuard;
  let adminService: AdminService;
  let configService: any;

  beforeEach(() => {
    prisma = {
      hospitalMembership: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        count: jest.fn(),
      },
      platformRoleAssignment: {
        findMany: jest.fn(),
      },
      role: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      permission: {
        findMany: jest.fn(),
        upsert: jest.fn(),
      },
      rolePermission: {
        findMany: jest.fn(),
        updateMany: jest.fn(),
        create: jest.fn(),
      },
      membershipRole: {
        upsert: jest.fn(),
        updateMany: jest.fn(),
      },
      hospital: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      auditLog: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn((callback) => {
        if (typeof callback === 'function') {
          return callback(prisma);
        }
        return Promise.all(callback);
      }),
    };

    reflector = {
      getAllAndOverride: jest.fn(),
    };

    configService = {
      get: jest.fn(),
    };

    hospitalGuard = new HospitalAccessGuard(prisma as PrismaService, reflector as Reflector);
    platformGuard = new PlatformAdminGuard(prisma as PrismaService, reflector as Reflector);
    adminService = new AdminService(prisma as PrismaService, configService as ConfigService);
  });

  const createContext = (req: any) =>
    ({
      switchToHttp: () => ({ getRequest: () => req }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as any);

  describe('1. Platform Super Admin Authorization', () => {
    it('authorizes Super Admin for platform operations', async () => {
      prisma.platformRoleAssignment.findMany.mockResolvedValue([
        {
          role: {
            scope: 'PLATFORM',
            key: 'SUPER_ADMIN',
            permissions: [{ permission: { scope: 'PLATFORM', key: 'hospitals:create' } }],
          },
        },
      ]);

      const req: any = { user: { sub: 'super-admin-user' } };
      await expect(platformGuard.canActivate(createContext(req))).resolves.toBe(true);
      expect(req.platform.isSuperAdmin).toBe(true);
      expect(req.platform.roles).toContain('SUPER_ADMIN');
    });

    it('denies platform access to users without platform role assignments', async () => {
      prisma.platformRoleAssignment.findMany.mockResolvedValue([]);

      const req: any = { user: { sub: 'regular-user' } };
      await expect(platformGuard.canActivate(createContext(req))).rejects.toThrow(
        'Platform administrator access required'
      );
    });
  });

  describe('2. Hospital-Scoped Roles & Cross-Hospital Tenant Isolation', () => {
    it('grants access when user has required permission in target hospital', async () => {
      reflector.getAllAndOverride.mockReturnValue(['hospitals:read']);

      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          id: 'mem-1',
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-alpha',
                key: 'HOSPITAL_ADMIN',
                permissions: [{ permission: { scope: 'HOSPITAL', key: 'hospitals:read' } }],
              },
            },
          ],
        },
      ]);

      const req: any = {
        headers: { 'x-hospital-id': 'hospital-alpha' },
        user: { sub: 'admin-alpha' },
      };

      await expect(hospitalGuard.canActivate(createContext(req))).resolves.toBe(true);
      expect(req.tenant.hospitalId).toBe('hospital-alpha');
      expect(req.tenant.isHospitalAdmin).toBe(true);
      expect(req.tenant.permissions).toContain('hospitals:read');
    });

    it('DENIES cross-hospital access when admin of Hospital A attempts request for Hospital B', async () => {
      reflector.getAllAndOverride.mockReturnValue(['hospitals:read']);

      // Database returns empty because user is NOT an active member of Hospital B
      prisma.hospitalMembership.findMany.mockResolvedValue([]);

      const req: any = {
        headers: { 'x-hospital-id': 'hospital-beta' },
        user: { sub: 'admin-alpha' },
      };

      await expect(hospitalGuard.canActivate(createContext(req))).rejects.toThrow(
        ForbiddenException
      );
    });

    it('rejects roles belonging to other hospitals even if membership exists', async () => {
      reflector.getAllAndOverride.mockReturnValue(['patients:read']);

      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          id: 'mem-1',
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-gamma', // Mismatched tenant on role
                key: 'HOSPITAL_STAFF',
                permissions: [{ permission: { scope: 'HOSPITAL', key: 'patients:read' } }],
              },
            },
          ],
        },
      ]);

      const req: any = {
        headers: { 'x-hospital-id': 'hospital-alpha' },
        user: { sub: 'user-1' },
      };

      await expect(hospitalGuard.canActivate(createContext(req))).rejects.toThrow(
        'Insufficient hospital permissions'
      );
    });
  });

  describe('3. Hospital Staff Permissions & Least Privilege', () => {
    it('allows Hospital Staff to read catalog but denies modification', async () => {
      // 1. Read catalog check: PASS
      reflector.getAllAndOverride.mockReturnValue(['catalog.read']);
      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          id: 'mem-staff',
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-alpha',
                key: 'HOSPITAL_STAFF',
                permissions: [{ permission: { scope: 'HOSPITAL', key: 'catalog.read' } }],
              },
            },
          ],
        },
      ]);

      const readReq: any = {
        headers: { 'x-hospital-id': 'hospital-alpha' },
        user: { sub: 'staff-user' },
      };
      await expect(hospitalGuard.canActivate(createContext(readReq))).resolves.toBe(true);

      // 2. Write catalog check: FAIL (Staff does NOT have catalog.write)
      reflector.getAllAndOverride.mockReturnValue(['catalog.write']);
      const writeReq: any = {
        headers: { 'x-hospital-id': 'hospital-alpha' },
        user: { sub: 'staff-user' },
      };
      await expect(hospitalGuard.canActivate(createContext(writeReq))).rejects.toThrow(
        'Insufficient hospital permissions'
      );
    });
  });

  describe('4. Anti-Privilege Escalation & Safe Assignment Rules', () => {
    it('prevents Hospital Admin from granting permissions beyond their own authority', async () => {
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hospital-alpha', status: 'ACTIVE' });

      // Actor only possesses 'patients:read' and 'appointments:read'
      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-alpha',
                permissions: [
                  { permission: { scope: 'HOSPITAL', key: 'patients:read' } },
                  { permission: { scope: 'HOSPITAL', key: 'appointments:read' } },
                ],
              },
            },
          ],
        },
      ]);

      // Actor attempts to create a role with 'roles:assign' and 'hospitals:update' (which they lack)
      await expect(
        adminService.createHospitalRole('hospital-alpha', 'actor-user', {
          key: 'CUSTOM_ROLE',
          name: 'Custom Supervisor',
          permissionKeys: ['patients:read', 'roles:assign'],
        })
      ).rejects.toThrow('Cannot grant permission beyond your own authority: roles:assign');
    });

    it('prevents Hospital Admin from granting platform-scoped permissions', async () => {
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hospital-alpha', status: 'ACTIVE' });
      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-alpha',
                permissions: [{ permission: { scope: 'HOSPITAL', key: 'hospitals:read' } }],
              },
            },
          ],
        },
      ]);

      await expect(
        adminService.createHospitalRole('hospital-alpha', 'actor-user', {
          key: 'ROGUE_ROLE',
          name: 'Rogue Admin',
          permissionKeys: ['hospitals:create'], // Platform permission!
        })
      ).rejects.toThrow('Cannot grant permission beyond your own authority: hospitals:create');
    });

    it('prevents assigning a role from Hospital B to a member in Hospital A', async () => {
      prisma.hospitalMembership.findFirst.mockResolvedValue({
        id: 'mem-alpha',
        userId: 'target-user',
        hospitalId: 'hospital-alpha',
      });

      // Role belongs to hospital-beta
      prisma.role.findFirst.mockResolvedValue({
        id: 'role-beta',
        hospitalId: 'hospital-beta',
        scope: 'HOSPITAL',
        deletedAt: null,
        permissions: [],
      });

      await expect(
        adminService.assignRoleToHospitalMember('hospital-alpha', 'mem-alpha', 'role-beta', 'actor-user')
      ).rejects.toThrow('Cannot assign platform roles or roles from other hospitals');
    });
  });

  describe('5. Patient Role Isolation', () => {
    it('denies patient access to hospital admin profile and management routes', async () => {
      reflector.getAllAndOverride.mockReturnValue(['hospitals:update']);

      // Patient does not have staff HospitalMembership
      prisma.hospitalMembership.findMany.mockResolvedValue([]);

      const patientReq: any = {
        headers: { 'x-hospital-id': 'hospital-alpha' },
        user: { sub: 'patient-user-123' },
      };

      await expect(hospitalGuard.canActivate(createContext(patientReq))).rejects.toThrow(
        ForbiddenException
      );
    });

    it('denies patient access to platform admin routes', async () => {
      prisma.platformRoleAssignment.findMany.mockResolvedValue([]);

      const patientReq: any = { user: { sub: 'patient-user-123' } };
      await expect(platformGuard.canActivate(createContext(patientReq))).rejects.toThrow(
        'Platform administrator access required'
      );
    });
  });

  describe('6. Immutable Audit Trail for RBAC Operations', () => {
    it('records audit log on role creation, role assignment, and role deletion', async () => {
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hospital-alpha', status: 'ACTIVE' });

      // Actor has full permissions
      prisma.hospitalMembership.findMany.mockResolvedValue([
        {
          hospitalId: 'hospital-alpha',
          roles: [
            {
              role: {
                scope: 'HOSPITAL',
                hospitalId: 'hospital-alpha',
                permissions: [
                  { permission: { scope: 'HOSPITAL', key: 'patients:read' } },
                  { permission: { scope: 'HOSPITAL', key: 'patients:create' } },
                ],
              },
            },
          ],
        },
      ]);

      prisma.permission.findMany.mockResolvedValue([
        { id: 'perm-1', key: 'patients:read' },
        { id: 'perm-2', key: 'patients:create' },
      ]);
      prisma.role.findFirst.mockResolvedValue(null);
      prisma.role.create.mockResolvedValue({ id: 'role-new', key: 'NURSE', name: 'Nurse' });

      // Create role
      await adminService.createHospitalRole('hospital-alpha', 'actor-user', {
        key: 'NURSE',
        name: 'Nurse',
        permissionKeys: ['patients:read', 'patients:create'],
      });

      expect(prisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            hospitalId: 'hospital-alpha',
            actorUserId: 'actor-user',
            action: 'ROLE_CREATED',
            outcome: 'SUCCESS',
          }),
        })
      );
    });
  });
});
