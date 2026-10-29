import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(hospitalId: string, search?: string, specialty?: string, page = 1, limit = 20, sortOrder: 'asc' | 'desc' = 'asc') {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) ? Math.max(1, Math.min(100, limit)) : 20;
    const where = {
      hospitalId,
      status: 'ACTIVE',
      hospital: { status: 'ACTIVE' },
      ...(specialty ? { specialty: { contains: specialty } } : {}),
      ...(search ? { OR: [{ name: { contains: search } }, { specialty: { contains: search } }] } : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.doctor.count({ where }),
      this.prisma.doctor.findMany({
        where,
        include: { hospital: { select: { name: true, address: true } }, slots: { where: { isAvailable: true }, orderBy: [{ date: 'asc' }, { time: 'asc' }], take: 1 } },
        orderBy: [{ name: sortOrder }, { id: 'asc' }],
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
    ]);
    return {
      items: rows.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        title: doctor.title,
        specialty: doctor.specialty,
        experienceYears: doctor.experienceYears,
        rating: doctor.rating,
        reviewCount: doctor.reviewCount,
        isVerified: doctor.isVerified,
        avatarUrl: doctor.avatarUrl,
        hospitalName: doctor.hospital.name,
        location: doctor.hospital.address,
        consultationType: doctor.consultationModes,
        consultationFee: doctor.consultationFee,
        nextAvailableSlot: doctor.slots[0] ? `${doctor.slots[0].date} ${doctor.slots[0].time}` : null,
        aboutBio: doctor.aboutBio,
      })),
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  async findOne(hospitalId: string, id: string) {
    if (!id) throw new UnprocessableEntityException('Doctor ID is required');
    const doctor = await this.prisma.doctor.findFirst({
      where: { id, hospitalId, status: 'ACTIVE', hospital: { status: 'ACTIVE' } },
      include: { hospital: { select: { name: true, address: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return {
      id: doctor.id, name: doctor.name, title: doctor.title, specialty: doctor.specialty,
      experienceYears: doctor.experienceYears, rating: doctor.rating, reviewCount: doctor.reviewCount,
      isVerified: doctor.isVerified, avatarUrl: doctor.avatarUrl, hospitalName: doctor.hospital.name,
      location: doctor.hospital.address, consultationType: doctor.consultationModes,
      consultationFee: doctor.consultationFee, aboutBio: doctor.aboutBio,
    };
  }

  async findAvailableSlots(hospitalId: string, doctorId: string, date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new NotFoundException('Available slots not found');
    const doctor = await this.prisma.doctor.findFirst({ where: { id: doctorId, hospitalId, status: 'ACTIVE', hospital: { status: 'ACTIVE' } }, select: { id: true } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return this.prisma.appointmentSlot.findMany({
      where: { doctorId, date, isAvailable: true },
      select: { id: true, date: true, time: true, period: true, isAvailable: true },
      orderBy: [{ time: 'asc' }, { id: 'asc' }],
      take: 100,
    });
  }
}
