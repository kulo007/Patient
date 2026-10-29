import { HealthRecordsService } from './health-records.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('HealthRecordsService', () => {
  const prisma = {
    healthRecord: { count: jest.fn(), findMany: jest.fn() },
    healthVital: { findMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const service = new HealthRecordsService(prisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('filters record pagination by both patient and hospital', async () => {
    prisma.healthRecord.count.mockResolvedValue(1);
    prisma.healthRecord.findMany.mockResolvedValue([{ id: 'record-1' }]);
    prisma.$transaction.mockImplementation((queries: Promise<unknown>[]) => Promise.all(queries));
    const result = await service.findAllForPatient('patient-1', 'hospital-1');
    expect(prisma.healthRecord.count).toHaveBeenCalledWith({ where: { patientId: 'patient-1', hospitalId: 'hospital-1' } });
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it('filters vitals by both patient and hospital', async () => {
    prisma.healthVital.findMany.mockResolvedValue([]);
    await service.findVitalsForPatient('patient-1', 'hospital-1');
    expect(prisma.healthVital.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { patientId: 'patient-1', hospitalId: 'hospital-1' } }));
  });

  it('retrieves single health record and logs access', async () => {
    (prisma as any).healthRecord.findFirst = jest.fn().mockResolvedValue({ id: 'rec-1', title: 'Cardio Report' });
    (prisma as any).medicalRecordAccessLog = { create: jest.fn().mockResolvedValue({ id: 'log-1' }) };

    const record = await service.findOneForPatient('patient-1', 'hospital-1', 'rec-1', 'user-1');
    expect(record.id).toBe('rec-1');
    expect((prisma as any).medicalRecordAccessLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        healthRecordId: 'rec-1',
        patientId: 'patient-1',
        accessorUserId: 'user-1',
        accessType: 'VIEW',
      }),
    });
  });
});

