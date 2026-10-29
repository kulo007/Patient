import { NotFoundException } from '@nestjs/common';
import { QueueService } from './queue.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('QueueService', () => {
  const prisma = { queueToken: { findFirst: jest.fn(), updateMany: jest.fn() } };
  const service = new QueueService(prisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('scopes queue lookup to patient, hospital and appointment', async () => {
    prisma.queueToken.findFirst.mockResolvedValue({
      tokenNumber: 14, currentlyServing: 11, patientsAhead: 3, estimatedWaitMinutes: 12,
      acknowledgedAt: null, doctor: { name: 'Doctor', specialty: 'Cardiology' }, hospital: { name: 'Hospital' },
    });
    const status = await service.getStatus('patient-1', 'hospital-1', 'appointment-1');
    expect(prisma.queueToken.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({
      appointmentId: 'appointment-1', patientId: 'patient-1', hospitalId: 'hospital-1',
    }) }));
    expect(status.myTokenNumber).toBe(14);
  });

  it('does not reveal queue records outside the authorized scope', async () => {
    prisma.queueToken.findFirst.mockResolvedValue(null);
    await expect(service.getStatus('patient-1', 'hospital-1', 'other-appointment')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('acknowledges only the caller-owned tenant queue token', async () => {
    prisma.queueToken.updateMany.mockResolvedValue({ count: 1 });
    expect(await service.acknowledgeDelay('patient-1', 'hospital-1', 'appointment-1')).toEqual({ appointmentId: 'appointment-1', acknowledged: true });
    expect(prisma.queueToken.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: {
      appointmentId: 'appointment-1', patientId: 'patient-1', hospitalId: 'hospital-1',
    } }));
  });
});
