import { Injectable, ConflictException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAppointmentDto } from './dto/appointment.dto.js';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(patientId: string, hospitalId: string, dto: CreateAppointmentDto) {
    if (dto.patientId !== 'self' && dto.patientId !== patientId) {
      throw new UnprocessableEntityException('Booking for another patient requires an active dependent authorization');
    }
    try {
      return await this.prisma.$transaction(async (tx) => {
        const slot = await tx.appointmentSlot.findFirst({
          where: { id: dto.slotId, isAvailable: true, doctor: { hospitalId, status: 'ACTIVE', hospital: { status: 'ACTIVE' } } },
          include: { doctor: true, service: true },
        });
        if (!slot) throw new ConflictException('Selected time slot is unavailable');
        if (slot.service && slot.service.mode !== 'BOTH' && slot.service.mode !== dto.mode) {
          throw new UnprocessableEntityException('Selected service does not support this consultation mode');
        }
        const reserved = await tx.appointmentSlot.updateMany({ where: { id: slot.id, isAvailable: true }, data: { isAvailable: false } });
        if (reserved.count !== 1) throw new ConflictException('Selected time slot is unavailable');
        const count = await tx.appointment.count({ where: { hospitalId, doctorId: slot.doctorId, date: slot.date } });
        const appointment = await tx.appointment.create({
          data: {
            patientId,
            doctorId: slot.doctorId,
            hospitalId,
            slotId: slot.id,
            date: slot.date,
            timeSlot: slot.time,
            mode: dto.mode,
            tokenNumber: count + 1,
            consultationFee: slot.service ? slot.service.feeMinor / 100 : slot.doctor.consultationFee,
            serviceId: slot.serviceId,
          },
          include: { doctor: true, hospital: true },
        });
        if ('appointmentStatusHistory' in tx && typeof (tx as any).appointmentStatusHistory?.create === 'function') {
          await (tx as any).appointmentStatusHistory.create({
            data: {
              appointmentId: appointment.id,
              fromStatus: null,
              toStatus: 'SCHEDULED',
              reason: 'Initial booking',
            },
          });
        }
        return appointment;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException || error instanceof UnprocessableEntityException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Selected time slot is unavailable');
      }
      throw error;
    }
  }

  async findAllForPatient(patientId: string, hospitalId: string, page = 1, limit = 20, sortOrder: 'asc' | 'desc' = 'desc') {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) ? Math.max(1, Math.min(100, limit)) : 20;
    const where = { hospitalId, patientId, doctor: { hospitalId } };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.findMany({
        where,
        include: { doctor: true, hospital: { select: { id: true, name: true, address: true } }, queueToken: true },
        orderBy: [{ date: sortOrder }, { createdAt: 'desc' }],
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
    ]);
    return { items, page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) };
  }

  async findOne(patientId: string, hospitalId: string, id: string) {
    const appointment = await this.prisma.appointment.findFirst({
      where: { id, patientId, hospitalId, doctor: { hospitalId } },
      include: { doctor: true, hospital: true, queueToken: true },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    return appointment;
  }

  async cancel(patientId: string, hospitalId: string, id: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.findFirst({
        where: { id, patientId, hospitalId, doctor: { hospitalId } },
        include: { slot: true },
      });
      if (!appointment) throw new NotFoundException('Appointment not found');
      if (appointment.status !== 'SCHEDULED') throw new ConflictException('Appointment can no longer be cancelled');
      const updated = await tx.appointment.updateMany({ where: { id, patientId, hospitalId, status: 'SCHEDULED' }, data: { status: 'CANCELLED' } });
      if (updated.count !== 1) throw new ConflictException('Appointment can no longer be cancelled');
      if ('appointmentStatusHistory' in tx && typeof (tx as any).appointmentStatusHistory?.create === 'function') {
        await (tx as any).appointmentStatusHistory.create({
          data: {
            appointmentId: id,
            fromStatus: 'SCHEDULED',
            toStatus: 'CANCELLED',
            reason: 'Cancelled by patient',
          },
        });
      }
      if (appointment.slotId && appointment.slot?.doctorId === appointment.doctorId) {
        await tx.appointmentSlot.updateMany({
          where: { id: appointment.slotId, doctorId: appointment.doctorId },
          data: { isAvailable: true },
        });
      }
      return tx.appointment.findUniqueOrThrow({ where: { id } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return result;
  }
}
