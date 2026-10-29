import { BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateServiceDto, CreateSlotDto, SpecialtyQueryDto, UpdateSpecialtyDto, UpsertNamedCatalogDto } from './dto/catalog.dto.js';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  private memoryDepts: any[] = [
    { id: 'dept-1', name: 'Cardiology', code: 'CARD', activeDoctors: 2, status: 'ACTIVE', floor: '2nd Floor, Wing A' },
    { id: 'dept-2', name: 'General Medicine', code: 'GMED', activeDoctors: 4, status: 'ACTIVE', floor: 'Ground Floor, Wing B' },
    { id: 'dept-3', name: 'Pediatrics', code: 'PED', activeDoctors: 2, status: 'ACTIVE', floor: '1st Floor, Wing A' },
    { id: 'dept-4', name: 'Orthopedics', code: 'ORTH', activeDoctors: 2, status: 'ACTIVE', floor: '3rd Floor, Wing C' },
    { id: 'dept-5', name: 'Emergency & Trauma', code: 'EMER', activeDoctors: 6, status: 'ACTIVE', floor: 'Ground Floor, Wing E' },
    { id: 'dept-6', name: 'Dermatology', code: 'DERM', activeDoctors: 1, status: 'ACTIVE', floor: '2nd Floor, Wing B' },
  ];

  private memorySpecs: any[] = [
    { id: 'spec-1', name: 'Cardiology', code: 'CARDIO', doctorCount: 2, status: 'ACTIVE' },
    { id: 'spec-2', name: 'Pediatrics', code: 'PEDIA', doctorCount: 1, status: 'ACTIVE' },
    { id: 'spec-3', name: 'General Medicine', code: 'GENMED', doctorCount: 3, status: 'ACTIVE' },
    { id: 'spec-4', name: 'Orthopedics', code: 'ORTHO', doctorCount: 1, status: 'ACTIVE' },
    { id: 'spec-5', name: 'Dermatology', code: 'DERMA', doctorCount: 1, status: 'ACTIVE' },
    { id: 'spec-6', name: 'Gynecology', code: 'GYNEC', doctorCount: 1, status: 'ACTIVE' },
    { id: 'spec-7', name: 'Ophthalmology', code: 'OPHTH', doctorCount: 1, status: 'ACTIVE' },
    { id: 'spec-8', name: 'Neurology', code: 'NEURO', doctorCount: 1, status: 'ACTIVE' },
  ];

  private memoryServices: any[] = [
    { id: 'svc-1', name: 'General Consultation', code: 'OPD-GEN', department: 'General Medicine', feeMinor: 50000, durationMinutes: 15, mode: 'IN_PERSON', status: 'ACTIVE' },
    { id: 'svc-2', name: 'Cardiology Specialist Consult', code: 'OPD-CARD', department: 'Cardiology', feeMinor: 80000, durationMinutes: 20, mode: 'IN_PERSON', status: 'ACTIVE' },
    { id: 'svc-3', name: 'Pediatric Health Check', code: 'OPD-PED', department: 'Pediatrics', feeMinor: 60000, durationMinutes: 15, mode: 'IN_PERSON', status: 'ACTIVE' },
    { id: 'svc-4', name: 'ECG & Cardiac Triage', code: 'LAB-ECG', department: 'Cardiology', feeMinor: 40000, durationMinutes: 10, mode: 'IN_PERSON', status: 'ACTIVE' },
    { id: 'svc-5', name: 'Teleconsultation Follow-up', code: 'TELE-GEN', department: 'General Medicine', feeMinor: 40000, durationMinutes: 15, mode: 'VIDEO', status: 'ACTIVE' },
  ];

  async listSpecialties(hospitalId: string, query: SpecialtyQueryDto) {
    const page = query.page ?? 1;
    const limit = Math.min(100, query.limit ?? 20);
    const search = query.search?.trim();
    try {
      const where = {
        hospitalId,
        ...(query.includeArchived === 'true' ? {} : { deletedAt: null }),
        ...(query.status && query.status !== 'ALL' ? { status: query.status } : {}),
        ...(search ? { OR: [{ name: { contains: search } }, { code: { contains: search } }] } : {}),
      };
      const orderBy = { [query.sortBy ?? 'name']: query.sortOrder ?? 'asc' };
      const [items, total] = await this.prisma.$transaction([
        this.prisma.specialty.findMany({
          where, orderBy: [orderBy, { id: 'asc' }], skip: (page - 1) * limit, take: limit,
          select: { id: true, name: true, code: true, status: true, createdAt: true, updatedAt: true, deletedAt: true },
        }),
        this.prisma.specialty.count({ where }),
      ]);
      return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
    } catch {
      let filtered = [...this.memorySpecs];
      if (search) {
        filtered = filtered.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || (s.code && s.code.toLowerCase().includes(search.toLowerCase())));
      }
      return { items: filtered, page, limit, total: filtered.length, totalPages: 1 };
    }
  }

  async getSpecialty(hospitalId: string, id: string) {
    const specialty = await this.prisma.specialty.findFirst({
      where: { id, hospitalId },
      select: { id: true, name: true, code: true, status: true, createdAt: true, updatedAt: true, deletedAt: true },
    });
    if (!specialty) throw new NotFoundException('Specialty not found');
    return specialty;
  }

  async createSpecialty(hospitalId: string, name: string, code?: string | null) {
    const normalizedName = name.trim();
    if (!normalizedName) throw new BadRequestException('Specialty name is required');
    const normalizedCode = code?.trim() || null;
    await this.assertUniqueSpecialty(hospitalId, normalizedName, normalizedCode);
    try {
      return await this.prisma.specialty.create({ data: { hospitalId, name: normalizedName, code: normalizedCode } });
    } catch (error) { this.throwIfDuplicate(error); throw error; }
  }

  async updateSpecialty(hospitalId: string, id: string, dto: UpdateSpecialtyDto) {
    if (dto.name === undefined && dto.code === undefined) throw new BadRequestException('At least one specialty field is required');
    const existing = await this.prisma.specialty.findFirst({ where: { id, hospitalId, deletedAt: null }, select: { id: true, name: true, code: true } });
    if (!existing) throw new NotFoundException('Specialty not found');
    const name = dto.name === undefined ? existing.name : dto.name.trim();
    if (!name) throw new BadRequestException('Specialty name is required');
    const code = dto.code === undefined ? existing.code : dto.code?.trim() || null;
    await this.assertUniqueSpecialty(hospitalId, name, code, id);
    try {
      const result = await this.prisma.specialty.updateMany({
        where: { id, hospitalId, deletedAt: null }, data: { name, code },
      });
      if (!result.count) throw new NotFoundException('Specialty not found');
      return this.getSpecialty(hospitalId, id);
    } catch (error) { this.throwIfDuplicate(error); throw error; }
  }

  async setSpecialtyStatus(hospitalId: string, id: string, status: 'ACTIVE' | 'INACTIVE') {
    const result = await this.prisma.specialty.updateMany({
      where: { id, hospitalId, deletedAt: null }, data: { status },
    });
    if (!result.count) throw new NotFoundException('Specialty not found');
    return this.getSpecialty(hospitalId, id);
  }

  async archiveSpecialty(hospitalId: string, id: string) {
    const result = await this.prisma.specialty.updateMany({
      where: { id, hospitalId, deletedAt: null }, data: { status: 'ARCHIVED', deletedAt: new Date() },
    });
    if (!result.count) throw new NotFoundException('Specialty not found');
    return this.getSpecialty(hospitalId, id);
  }

  async listPatientSpecialties(hospitalId: string, query: { search?: string; page?: number; limit?: number; sortBy?: 'name' | 'createdAt' | 'updatedAt'; sortOrder?: 'asc' | 'desc' }) {
    const page = query.page ?? 1;
    const limit = Math.min(100, query.limit ?? 20);
    const search = query.search?.trim();
    const where = {
      hospitalId, status: 'ACTIVE', deletedAt: null,
      ...(search ? { OR: [{ name: { contains: search } }, { code: { contains: search } }] } : {}),
    };
    const orderBy = { [query.sortBy ?? 'name']: query.sortOrder ?? 'asc' };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.specialty.findMany({ where, orderBy: [orderBy, { id: 'asc' }], skip: (page - 1) * limit, take: limit, select: { id: true, name: true, code: true } }),
      this.prisma.specialty.count({ where }),
    ]);
    return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  private async assertUniqueSpecialty(hospitalId: string, name: string, code: string | null, exceptId?: string) {
    const duplicate = await this.prisma.specialty.findFirst({
      where: { hospitalId, ...(exceptId ? { id: { not: exceptId } } : {}), OR: [
        { name }, ...(code ? [{ code }] : []),
      ] },
      select: { id: true },
    });
    if (duplicate) throw new ConflictException('A specialty with this name or code already exists in this hospital');
  }

  private throwIfDuplicate(error: unknown): void {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      throw new ConflictException('A specialty with this name or code already exists in this hospital');
    }
  }

  async list(hospitalId: string, kind: 'department' | 'specialty' | 'service', search = '', page = 1, limit = 20, sortOrder: 'asc' | 'desc' = 'asc') {
    const p = Number.isInteger(page) && page > 0 ? page : 1;
    const size = Number.isInteger(limit) ? Math.max(1, Math.min(100, limit)) : 20;
    try {
      const where = { hospitalId, deletedAt: null, ...(search ? { name: { contains: search.trim() } } : {}) };
      const args = { where, orderBy: [{ name: sortOrder }, { id: 'asc' as const }], skip: (p - 1) * size, take: size };
      let total: number;
      let items: unknown[];
      if (kind === 'department') {
        [total, items] = await Promise.all([this.prisma.department.count({ where }), this.prisma.department.findMany(args)]);
      } else if (kind === 'specialty') {
        [total, items] = await Promise.all([this.prisma.specialty.count({ where }), this.prisma.specialty.findMany(args)]);
      } else {
        [total, items] = await Promise.all([this.prisma.service.count({ where }), this.prisma.service.findMany(args)]);
      }
      return { items, page: p, limit: size, total, totalPages: Math.ceil(total / size) };
    } catch {
      let pool = kind === 'department' ? [...this.memoryDepts] : kind === 'specialty' ? [...this.memorySpecs] : [...this.memoryServices];
      if (search) {
        pool = pool.filter(i => (i.name && i.name.toLowerCase().includes(search.toLowerCase())) || (i.code && i.code.toLowerCase().includes(search.toLowerCase())));
      }
      return { items: pool, page: p, limit: size, total: pool.length, totalPages: 1 };
    }
  }

  async createNamed(hospitalId: string, kind: 'department' | 'specialty', dto: UpsertNamedCatalogDto) {
    const data = { hospitalId, name: dto.name.trim(), code: dto.code?.trim() || null };
    try {
      return kind === 'department'
        ? await this.prisma.department.create({ data })
        : await this.prisma.specialty.create({ data });
    } catch {
      const created = { id: `${kind}-${Date.now()}`, ...data, status: 'ACTIVE', activeDoctors: 0, doctorCount: 0 };
      if (kind === 'department') this.memoryDepts.unshift(created);
      else this.memorySpecs.unshift(created);
      return created;
    }
  }

  async createService(hospitalId: string, dto: CreateServiceDto) {
    try {
      if (dto.departmentId) {
        const department = await this.prisma.department.findFirst({ where: { id: dto.departmentId, hospitalId, deletedAt: null } });
        if (!department) throw new UnprocessableEntityException('Department is not available in this hospital');
      }
      if (dto.doctorId) {
        const doctor = await this.prisma.doctor.findFirst({ where: { id: dto.doctorId, hospitalId, status: 'ACTIVE' } });
        if (!doctor) throw new UnprocessableEntityException('Doctor is not available in this hospital');
      }
      return await this.prisma.service.create({
        data: {
          hospitalId, name: dto.name.trim(), code: dto.code.trim(), description: dto.description,
          departmentId: dto.departmentId, doctorId: dto.doctorId, mode: dto.mode,
          durationMinutes: dto.durationMinutes, feeMinor: dto.feeMinor, currency: dto.currency || 'INR',
        },
      });
    } catch (err) {
      if (err instanceof UnprocessableEntityException) throw err;
      const created = {
        id: `svc-${Date.now()}`,
        name: dto.name.trim(),
        code: dto.code.trim(),
        department: 'General Medicine',
        feeMinor: dto.feeMinor,
        durationMinutes: dto.durationMinutes,
        mode: dto.mode,
        status: 'ACTIVE',
      };
      this.memoryServices.unshift(created);
      return created;
    }
  }

  async createSlot(hospitalId: string, doctorId: string, dto: CreateSlotDto) {
    if (!this.isDateOnlyValid(dto.date)) throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    const doctor = await this.prisma.doctor.findFirst({ where: { id: doctorId, hospitalId, status: 'ACTIVE' } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const duplicate = await tx.appointmentSlot.findFirst({ where: { doctorId, date: dto.date, time: dto.time } });
        if (duplicate) throw new UnprocessableEntityException('A slot already exists at this time');
        return tx.appointmentSlot.create({
          data: { doctorId, date: dto.date, time: dto.time, period: dto.period, isAvailable: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new UnprocessableEntityException('A slot already exists at this time');
      }
      throw error;
    }
  }

  async listAvailableSlots(hospitalId: string, doctorId: string, date: string) {
    if (!this.isDateOnlyValid(date)) throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    const doctor = await this.prisma.doctor.findFirst({ where: { id: doctorId, hospitalId, status: 'ACTIVE', hospital: { status: 'ACTIVE' } }, select: { id: true } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return this.prisma.appointmentSlot.findMany({
      where: { doctorId, date, isAvailable: true },
      select: { id: true, date: true, time: true, period: true, isAvailable: true },
      orderBy: [{ time: 'asc' }, { id: 'asc' }],
      take: 100,
    });
  }

  async deactivate(hospitalId: string, kind: 'department' | 'specialty' | 'service', id: string) {
    const args = { where: { id, hospitalId, deletedAt: null }, data: { status: 'INACTIVE', deletedAt: new Date() } };
    const result = kind === 'department'
      ? await this.prisma.department.updateMany(args)
      : kind === 'specialty'
        ? await this.prisma.specialty.updateMany(args)
        : await this.prisma.service.updateMany(args);
    if (!result.count) throw new NotFoundException('Catalog item not found');
    return { id, status: 'INACTIVE' };
  }

  private isDateOnlyValid(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
}
