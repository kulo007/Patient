import { FamilyService } from './family.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('FamilyService', () => {
  const prisma = {
    user: { findUnique: jest.fn() },
    patient: { findUnique: jest.fn() },
    familyMember: { findMany: jest.fn(), create: jest.fn() },
  };
  const service = new FamilyService(prisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('returns only the authenticated account holder dependent links', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', fullName: 'Patient' });
    prisma.patient.findUnique.mockResolvedValue(null);
    prisma.familyMember.findMany.mockResolvedValue([{ id: 'family-1', fullName: 'Dependent', userId: 'user-1' }]);
    const members = await service.getMembers('user-1');
    expect(prisma.familyMember.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'user-1' } }));
    expect(members).toHaveLength(1);
    expect(members[0].fullName).toBe('Dependent');
  });

  it('persists a validated dependent under the authenticated user', async () => {
    prisma.familyMember.create.mockResolvedValue({ id: 'family-2', fullName: 'Lucas', permissionLevel: 'BOOKING_ONLY' });
    const result = await service.addMember('user-1', {
      fullName: 'Lucas', relationship: 'CHILD', age: 4, gender: 'OTHER', permissionLevel: 'BOOKING_ONLY',
    });
    expect(prisma.familyMember.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ userId: 'user-1', fullName: 'Lucas' }) }));
    expect(result.isPrimaryAccount).toBe(false);
  });
});
