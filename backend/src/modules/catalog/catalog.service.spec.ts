import { ConflictException, NotFoundException } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

describe('CatalogService Specialty lifecycle', () => {
  const prisma = {
    specialty: {
      findMany: jest.fn(), count: jest.fn(), findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  let service: CatalogService;
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((operations: Promise<unknown>[]) => Promise.all(operations));
    service = new CatalogService(prisma as never);
  });

  it('searches, filters, sorts, paginates and scopes specialty rows by tenant', async () => {
    prisma.specialty.findMany.mockResolvedValue([{ id: 'specialty-a', name: 'Cardiology' }]);
    prisma.specialty.count.mockResolvedValue(21);
    const result = await service.listSpecialties('hospital-a', {
      search: 'cardio', status: 'INACTIVE', includeArchived: 'false', sortBy: 'updatedAt', sortOrder: 'desc', page: 2, limit: 10,
    });
    expect(result).toMatchObject({ page: 2, limit: 10, total: 21, totalPages: 3 });
    expect(prisma.specialty.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ hospitalId: 'hospital-a', status: 'INACTIVE', deletedAt: null, OR: [{ name: { contains: 'cardio' } }, { code: { contains: 'cardio' } }] }),
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }], skip: 10, take: 10,
    }));
  });

  it('returns not found for a detail ID owned by another hospital', async () => {
    prisma.specialty.findFirst.mockResolvedValue(null);
    await expect(service.getSpecialty('hospital-a', 'specialty-b')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.specialty.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'specialty-b', hospitalId: 'hospital-a' } }));
  });

  it('creates a tenant-owned specialty and rejects duplicates before writing', async () => {
    prisma.specialty.findFirst.mockResolvedValue(null);
    prisma.specialty.create.mockResolvedValue({ id: 'specialty-a', hospitalId: 'hospital-a', name: 'Cardiology', code: 'CARD' });
    await expect(service.createSpecialty('hospital-a', ' Cardiology ', ' CARD ')).resolves.toMatchObject({ hospitalId: 'hospital-a', name: 'Cardiology', code: 'CARD' });
    expect(prisma.specialty.create).toHaveBeenCalledWith({ data: { hospitalId: 'hospital-a', name: 'Cardiology', code: 'CARD' } });
    prisma.specialty.findFirst.mockResolvedValue({ id: 'specialty-old' });
    await expect(service.createSpecialty('hospital-a', 'Cardiology')).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.specialty.create).toHaveBeenCalledTimes(1);
  });

  it('tenant-filters edit and duplicate checks, and prevents editing a foreign row', async () => {
    const existing = { id: 'specialty-a', name: 'Cardiology', code: 'CARD' };
    prisma.specialty.findFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(null).mockResolvedValueOnce({ ...existing, name: 'Cardiac Care' });
    prisma.specialty.updateMany.mockResolvedValue({ count: 1 });
    await expect(service.updateSpecialty('hospital-a', 'specialty-a', { name: 'Cardiac Care' })).resolves.toMatchObject({ name: 'Cardiac Care' });
    expect(prisma.specialty.updateMany).toHaveBeenCalledWith({ where: { id: 'specialty-a', hospitalId: 'hospital-a', deletedAt: null }, data: { name: 'Cardiac Care', code: 'CARD' } });

    prisma.specialty.findFirst.mockResolvedValueOnce(null);
    await expect(service.updateSpecialty('hospital-a', 'specialty-b', { name: 'Other' })).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.specialty.updateMany).toHaveBeenCalledTimes(1);
  });

  it('changes status without archiving and soft-archives within the same tenant', async () => {
    const active = { id: 'specialty-a', status: 'ACTIVE', deletedAt: null };
    prisma.specialty.updateMany.mockResolvedValue({ count: 1 });
    prisma.specialty.findFirst.mockResolvedValue(active);
    await service.setSpecialtyStatus('hospital-a', 'specialty-a', 'ACTIVE');
    expect(prisma.specialty.updateMany).toHaveBeenNthCalledWith(1, { where: { id: 'specialty-a', hospitalId: 'hospital-a', deletedAt: null }, data: { status: 'ACTIVE' } });
    await service.archiveSpecialty('hospital-a', 'specialty-a');
    expect(prisma.specialty.updateMany).toHaveBeenNthCalledWith(2, expect.objectContaining({
      where: { id: 'specialty-a', hospitalId: 'hospital-a', deletedAt: null }, data: { status: 'ARCHIVED', deletedAt: expect.any(Date) },
    }));
  });

  it('returns only active, unarchived specialties to patient memberships', async () => {
    prisma.specialty.findMany.mockResolvedValue([]);
    prisma.specialty.count.mockResolvedValue(0);
    await service.listPatientSpecialties('hospital-a', { search: 'card', page: 1, limit: 10, sortOrder: 'asc' });
    expect(prisma.specialty.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { hospitalId: 'hospital-a', status: 'ACTIVE', deletedAt: null, OR: [{ name: { contains: 'card' } }, { code: { contains: 'card' } }] } }));
  });
});
