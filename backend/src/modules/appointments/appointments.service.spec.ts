import { ConflictException, UnprocessableEntityException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('AppointmentsService', () => {
  const prisma = { $transaction: jest.fn() };
  const service = new AppointmentsService(prisma as unknown as PrismaService);
  const dto = { doctorId: 'untrusted-doctor', date: '2099-01-01', slotId: 'slot-1', slotTime: '99:99', patientId: 'self', mode: 'IN_PERSON' as const, consultationFee: 1 };

  beforeEach(() => prisma.$transaction.mockReset());

  it('rejects booking another patient without dependent authorization', async () => {
    await expect(service.create('patient-1', 'hospital-1', { ...dto, patientId: 'patient-2' })).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('uses slot and doctor data scoped to the server tenant instead of client-supplied fields', async () => {
    const tx = {
      appointmentSlot: {
        findFirst: jest.fn().mockResolvedValue({ id: 'slot-1', doctorId: 'doctor-1', date: '2099-02-03', time: '10:30 AM', doctor: { consultationFee: 725 } }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      appointment: {
        count: jest.fn().mockResolvedValue(2),
        create: jest.fn().mockResolvedValue({ id: 'appointment-1', doctorId: 'doctor-1', hospitalId: 'hospital-1', date: '2099-02-03', timeSlot: '10:30 AM', consultationFee: 725 }),
      },
    };
    prisma.$transaction.mockImplementation((callback: (arg: typeof tx) => unknown) => callback(tx));
    const result = await service.create('patient-1', 'hospital-1', dto);
    expect(tx.appointmentSlot.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: 'slot-1', doctor: expect.objectContaining({ hospitalId: 'hospital-1' }) }),
    }));
    expect(tx.appointment.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ doctorId: 'doctor-1', date: '2099-02-03', timeSlot: '10:30 AM', consultationFee: 725, tokenNumber: 3 }),
    }));
    expect(result.hospitalId).toBe('hospital-1');
  });

  it('rejects a slot already reserved by another transaction', async () => {
    const tx = { appointmentSlot: { findFirst: jest.fn().mockResolvedValue({ id: 'slot-1', doctorId: 'doc-1', doctor: { consultationFee: 100 } }), updateMany: jest.fn().mockResolvedValue({ count: 0 }) } };
    prisma.$transaction.mockImplementation((callback: (arg: typeof tx) => unknown) => callback(tx));
    await expect(service.create('patient-1', 'hospital-1', dto)).rejects.toBeInstanceOf(ConflictException);
  });
});
