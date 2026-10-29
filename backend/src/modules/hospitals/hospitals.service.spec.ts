import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { HospitalsService } from './hospitals.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('HospitalsService', () => {
  let service: HospitalsService;
  let prisma: {
    hospital: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
    };
    patient: {
      findUnique: jest.Mock;
    };
    patientHospitalMembership: {
      findUnique: jest.Mock;
      update: jest.Mock;
      create: jest.Mock;
      findMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      hospital: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
      },
      patient: {
        findUnique: jest.fn(),
      },
      patientHospitalMembership: {
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HospitalsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<HospitalsService>(HospitalsService);
  });

  describe('listActive', () => {
    it('returns list of active hospitals', async () => {
      const activeHospitals = [
        {
          id: 'hosp-1',
          name: 'City Hospital',
          address: 'Main St',
          latitude: 12.97,
          longitude: 77.59,
          contactPhone: '+919876543210',
          isAvailable24x7: true,
        },
      ];
      prisma.hospital.findMany.mockResolvedValue(activeHospitals);

      const result = await service.listActive();
      expect(result).toEqual(activeHospitals);
      expect(prisma.hospital.findMany).toHaveBeenCalledWith({
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          name: true,
          address: true,
          latitude: true,
          longitude: true,
          contactPhone: true,
          isAvailable24x7: true,
        },
        orderBy: { name: 'asc' },
        take: 100,
      });
    });
  });

  describe('requestMembership', () => {
    it('throws NotFoundException if hospital does not exist', async () => {
      prisma.patient.findUnique.mockResolvedValue({ id: 'pat-1' });
      prisma.hospital.findFirst.mockResolvedValue(null);

      await expect(service.requestMembership('usr-1', 'hosp-999')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws UnprocessableEntityException if user has no patient profile', async () => {
      prisma.patient.findUnique.mockResolvedValue(null);
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hosp-1' });

      await expect(service.requestMembership('usr-1', 'hosp-1')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('returns existing membership if already exists and not revoked', async () => {
      prisma.patient.findUnique.mockResolvedValue({ id: 'pat-1' });
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hosp-1' });
      prisma.patientHospitalMembership.findUnique.mockResolvedValue({
        id: 'mem-1',
        hospitalId: 'hosp-1',
        status: 'ACTIVE',
      });

      const res = await service.requestMembership('usr-1', 'hosp-1');
      expect(res.id).toBe('mem-1');
      expect(prisma.patientHospitalMembership.create).not.toHaveBeenCalled();
    });

    it('creates new membership request when none exists', async () => {
      prisma.patient.findUnique.mockResolvedValue({ id: 'pat-1' });
      prisma.hospital.findFirst.mockResolvedValue({ id: 'hosp-1' });
      prisma.patientHospitalMembership.findUnique.mockResolvedValue(null);
      prisma.patientHospitalMembership.create.mockResolvedValue({
        id: 'mem-new',
        hospitalId: 'hosp-1',
        status: 'PENDING',
      });

      const res = await service.requestMembership('usr-1', 'hosp-1');
      expect(res.status).toBe('PENDING');
      expect(prisma.patientHospitalMembership.create).toHaveBeenCalledWith({
        data: { hospitalId: 'hosp-1', patientId: 'pat-1', status: 'PENDING' },
        select: { id: true, hospitalId: true, status: true, createdAt: true },
      });
    });
  });

  describe('listMyMemberships', () => {
    it('returns all memberships for patient', async () => {
      prisma.patient.findUnique.mockResolvedValue({ id: 'pat-1' });
      prisma.patientHospitalMembership.findMany.mockResolvedValue([
        { id: 'mem-1', hospitalId: 'hosp-1', status: 'ACTIVE', hospital: { name: 'Hospital A' } },
      ]);

      const res = await service.listMyMemberships('usr-1');
      expect(res).toHaveLength(1);
    });

    it('throws NotFoundException if patient does not exist', async () => {
      prisma.patient.findUnique.mockResolvedValue(null);
      await expect(service.listMyMemberships('usr-1')).rejects.toThrow(NotFoundException);
    });
  });
});
