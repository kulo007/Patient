import { AdminService } from './admin.service.js';
import { createHash } from 'node:crypto';

describe('AdminService platform hospital management', () => {
  const prisma = {
    hospital: {
      findMany: jest.fn(), count: jest.fn(), updateMany: jest.fn(), findUnique: jest.fn(), findFirst: jest.fn(),
    },
    hospitalMembership: { findMany: jest.fn() },
    $transaction: jest.fn(),
    staffInvitation: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    authSession: { updateMany: jest.fn() },
    role: { findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn() },
    permission: { findMany: jest.fn() },
    rolePermission: { findMany: jest.fn(), updateMany: jest.fn(), create: jest.fn() },
    platformSettings: { upsert: jest.fn(), findUnique: jest.fn() },
    isHealthy: jest.fn().mockResolvedValue(true),
  };
  const config = { get: jest.fn() };
  let service: AdminService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AdminService(prisma as never, config as never);
  });

  it('searches and paginates the platform hospital directory', async () => {
    prisma.hospital.findMany.mockResolvedValue([{ id: 'hospital-a', slug: 'north-clinic' }]);
    prisma.hospital.count.mockResolvedValue(21);
    prisma.$transaction.mockImplementation((operations: Promise<unknown>[]) => Promise.all(operations));

    const page = await service.listHospitals({ search: 'clinic', status: 'ACTIVE', page: 2, limit: 10, sortOrder: 'desc' });

    expect(page).toMatchObject({ page: 2, limit: 10, total: 21, totalPages: 3 });
    expect(prisma.hospital.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ status: 'ACTIVE', OR: expect.arrayContaining([{ slug: { contains: 'clinic' } }]) }),
      skip: 10, take: 10,
    }));
  });

  it('resolves a Hospital Admin identity only when exactly one active hospital is assigned', async () => {
    prisma.hospitalMembership.findMany.mockResolvedValue([{ hospitalId: 'hospital-a', hospital: { id: 'hospital-a', name: 'North Clinic' }, roles: [{ role: { scope: 'HOSPITAL', key: 'HOSPITAL_ADMIN', hospitalId: 'hospital-a', deletedAt: null } }] }]);
    await expect(service.getHospitalIdentity('user-a')).resolves.toEqual({
      hospital: { id: 'hospital-a', name: 'North Clinic' },
      roles: ['HOSPITAL_ADMIN'],
      permissions: [],
    });
    expect(prisma.hospitalMembership.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ userId: 'user-a', status: 'ACTIVE', revokedAt: null }),
    }));
    prisma.hospitalMembership.findMany.mockResolvedValue([
      { hospitalId: 'hospital-a', hospital: { id: 'hospital-a' }, roles: [{ role: { scope: 'HOSPITAL', key: 'HOSPITAL_ADMIN', hospitalId: 'hospital-a', deletedAt: null } }] },
      { hospitalId: 'hospital-b', hospital: { id: 'hospital-b' }, roles: [{ role: { scope: 'HOSPITAL', key: 'HOSPITAL_ADMIN', hospitalId: 'hospital-b', deletedAt: null } }] },
    ]);
    await expect(service.getHospitalIdentity('user-a')).rejects.toThrow('An active Hospital Admin membership is required');
  });

  it('changes only the selected hospital status and returns details', async () => {
    const hospital = { id: 'hospital-a', status: 'SUSPENDED', _count: { doctors: 0, patientMemberships: 0, memberships: 1 } };
    prisma.hospital.updateMany.mockResolvedValue({ count: 1 });
    prisma.hospital.findUnique.mockResolvedValue(hospital);

    await expect(service.updateHospitalStatus('hospital-a', 'SUSPENDED')).resolves.toEqual(hospital);
    expect(prisma.hospital.updateMany).toHaveBeenCalledWith({ where: { id: 'hospital-a' }, data: { status: 'SUSPENDED' } });
    expect(prisma.hospital.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'hospital-a' } }));
  });

  it('reads and updates only the server-resolved hospital profile', async () => {
    const profile = { id: 'hospital-a', name: 'North Clinic', address: 'One Main Road', contactPhone: '+919876543210' };
    prisma.hospital.findFirst.mockResolvedValue(profile);
    prisma.hospital.updateMany.mockResolvedValue({ count: 1 });
    await expect(service.getHospitalProfile('hospital-a')).resolves.toEqual(profile);
    expect(prisma.hospital.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'hospital-a', status: 'ACTIVE' } }));
    await expect(service.updateHospitalProfile('hospital-a', { name: ' North Clinic Updated ' })).resolves.toEqual(profile);
    expect(prisma.hospital.updateMany).toHaveBeenCalledWith({ where: { id: 'hospital-a', status: 'ACTIVE' }, data: { name: 'North Clinic Updated' } });
  });

  it('accepts an invitation for its invited user in a single transaction', async () => {
    const rawToken = 'random-unpredictable-invitation-token-123456789012345678901234567890';
    prisma.staffInvitation.findUnique.mockResolvedValue({
      id: 'invite-a', hospitalId: 'hospital-a', userId: 'user-a', status: 'PENDING',
      expiresAt: new Date(Date.now() + 60_000), hospital: { status: 'ACTIVE', name: 'North Clinic' },
    });
    const tx = {
      hospital: { findFirst: jest.fn().mockResolvedValue({ id: 'hospital-a' }) },
      staffInvitation: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      hospitalMembership: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
    };
    prisma.$transaction.mockImplementation((callback: (transaction: typeof tx) => unknown) => callback(tx));

    await expect(service.acceptStaffInvitation('user-a', rawToken)).resolves.toEqual({
      hospitalId: 'hospital-a', hospitalName: 'North Clinic', status: 'ACTIVE',
    });
    expect(prisma.staffInvitation.findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { tokenHash: createHash('sha256').update(rawToken).digest('hex') },
    }));
    expect(tx.staffInvitation.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ status: 'PENDING' }) }));
    expect(tx.hospitalMembership.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { hospitalId: 'hospital-a', userId: 'user-a', status: 'INVITED' } }));
  });

  it('rejects invitation use by an account other than the invitee', async () => {
    prisma.staffInvitation.findUnique.mockResolvedValue({
      id: 'invite-a', hospitalId: 'hospital-a', userId: 'user-a', status: 'PENDING',
      expiresAt: new Date(Date.now() + 60_000), hospital: { status: 'ACTIVE', name: 'North Clinic' },
    });
    await expect(service.acceptStaffInvitation('another-user', 'random-unpredictable-token')).rejects.toThrow('Invitation is invalid or expired');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('revokes all sessions when disabling a user and prevents disabling self', async () => {
    const tx = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ id: 'user-b', fullName: 'B', phoneNumber: '+919876543210', status: 'ACTIVE', platformRoleAssignments: [] }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      authSession: { updateMany: jest.fn().mockResolvedValue({ count: 2 }) },
      platformRoleAssignment: { count: jest.fn() },
    };
    prisma.$transaction.mockImplementation((callback: (transaction: typeof tx) => unknown) => callback(tx));
    await expect(service.updatePlatformUserStatus('user-a', 'user-b', 'DISABLED')).resolves.toMatchObject({ id: 'user-b', status: 'DISABLED' });
    expect(tx.authSession.updateMany).toHaveBeenCalledWith({ where: { userId: 'user-b', revokedAt: null }, data: { revokedAt: expect.any(Date) } });
    await expect(service.updatePlatformUserStatus('user-a', 'user-a', 'DISABLED')).rejects.toThrow('You cannot disable your own platform session');
  });

  it('rejects permission keys outside the hospital permission catalog', async () => {
    prisma.role.findUnique.mockResolvedValue({ id: 'role-a', scope: 'HOSPITAL', key: 'HOSPITAL_ADMIN', deletedAt: null });
    prisma.permission.findMany.mockResolvedValue([]);
    await expect(service.updateHospitalRolePermissions('role-a', ['platform.secret'])).rejects.toThrow('unknown or outside hospital scope');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('soft revokes removed hospital role permissions in a transaction', async () => {
    prisma.role.findUnique
      .mockResolvedValueOnce({ id: 'role-a', scope: 'HOSPITAL', key: 'HOSPITAL_ADMIN', deletedAt: null })
      .mockResolvedValueOnce({ id: 'role-a', hospitalId: 'hospital-a', key: 'HOSPITAL_ADMIN', name: 'Hospital Admin', permissions: [] });
    prisma.permission.findMany.mockResolvedValue([{ id: 'permission-new', key: 'catalog.read' }]);
    const tx = {
      rolePermission: {
        findMany: jest.fn().mockResolvedValue([{ permissionId: 'permission-old', revokedAt: null }]),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }), create: jest.fn().mockResolvedValue({}),
      },
    };
    prisma.$transaction.mockImplementation((callback: (transaction: typeof tx) => unknown) => callback(tx));
    await service.updateHospitalRolePermissions('role-a', ['catalog.read']);
    expect(tx.rolePermission.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { roleId: 'role-a', permissionId: 'permission-old', revokedAt: null },
    }));
    expect(tx.rolePermission.create).toHaveBeenCalledWith({ data: { roleId: 'role-a', permissionId: 'permission-new' } });
  });

  it('persists platform settings without returning environment secrets', async () => {
    const settings = { id: 1, platformName: 'Caregrid Health', supportEmail: null, defaultCurrency: 'INR', patientRegistrationEnabled: true, updatedAt: new Date() };
    prisma.platformSettings.upsert.mockResolvedValue(settings);
    prisma.platformSettings.findUnique.mockResolvedValue(settings);
    await expect(service.updatePlatformSettings('super-admin', { platformName: 'Caregrid Health' })).resolves.toEqual(settings);
    expect(prisma.platformSettings.upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 1 }, update: expect.objectContaining({ platformName: 'Caregrid Health', updatedById: 'super-admin' }) }));
    expect(JSON.stringify(settings)).not.toContain('API_KEY');
  });

  it('reports dependency configuration without exposing values', async () => {
    config.get.mockImplementation((key: string) => key === 'SMS_GATEWAY_URL' || key === 'SMS_GATEWAY_API_KEY' ? 'configured-secret-value' : undefined);
    const status = await service.getPlatformSystemHealth();
    expect(status).toMatchObject({ status: 'OPERATIONAL', database: { status: 'HEALTHY' }, integrations: { smsDelivery: { configured: true } } });
    expect(JSON.stringify(status)).not.toContain('configured-secret-value');
  });
});
