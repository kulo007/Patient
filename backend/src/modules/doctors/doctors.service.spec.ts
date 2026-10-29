import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { DoctorsService } from './doctors.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('DoctorsService', () => {
  let service: DoctorsService;
  let prisma: {
    doctor: {
      count: jest.Mock;
      findMany: jest.Mock;
      findFirst: jest.Mock;
    };
    appointmentSlot: {
      findMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      doctor: {
        count: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
      },
      appointmentSlot: {
        findMany: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DoctorsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<DoctorsService>(DoctorsService);
  });

  describe('findAll', () => {
    it('returns paginated active doctors with next available slot', async () => {
      const mockDoctors = [
        {
          id: 'doc-1',
          name: 'Dr. Sarah Jenkins',
          title: 'Senior Cardiologist',
          specialty: 'Cardiology',
          experienceYears: 12,
          rating: 4.8,
          reviewCount: 120,
          isVerified: true,
          avatarUrl: 'https://example.com/dr-sarah.jpg',
          consultationModes: 'IN_PERSON,VIDEO',
          consultationFee: 500,
          aboutBio: 'Cardiology specialist',
          hospital: { name: 'Metro Health Hospital', address: '123 Main St' },
          slots: [{ date: '2026-10-30', time: '09:00' }],
        },
      ];

      prisma.$transaction.mockResolvedValue([1, mockDoctors]);

      const result = await service.findAll('hosp-1', 'Sarah', 'Cardiology', 1, 10, 'asc');

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0]?.name).toBe('Dr. Sarah Jenkins');
      expect(result.items[0]?.nextAvailableSlot).toBe('2026-10-30 09:00');
      expect(result.items[0]?.hospitalName).toBe('Metro Health Hospital');
    });
  });

  describe('findOne', () => {
    it('throws UnprocessableEntityException if ID is empty', async () => {
      await expect(service.findOne('hosp-1', '')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('throws NotFoundException if doctor does not exist', async () => {
      prisma.doctor.findFirst.mockResolvedValue(null);

      await expect(service.findOne('hosp-1', 'doc-999')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('returns doctor details when found', async () => {
      prisma.doctor.findFirst.mockResolvedValue({
        id: 'doc-1',
        name: 'Dr. Sarah Jenkins',
        title: 'Senior Cardiologist',
        specialty: 'Cardiology',
        experienceYears: 12,
        rating: 4.8,
        reviewCount: 120,
        isVerified: true,
        avatarUrl: 'https://example.com/dr-sarah.jpg',
        consultationModes: 'IN_PERSON,VIDEO',
        consultationFee: 500,
        aboutBio: 'Cardiology specialist',
        hospital: { name: 'Metro Health Hospital', address: '123 Main St' },
      });

      const doc = await service.findOne('hosp-1', 'doc-1');
      expect(doc.id).toBe('doc-1');
      expect(doc.hospitalName).toBe('Metro Health Hospital');
    });
  });

  describe('findAvailableSlots', () => {
    it('throws NotFoundException if date format is invalid', async () => {
      await expect(
        service.findAvailableSlots('hosp-1', 'doc-1', 'invalid-date'),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException if doctor does not exist', async () => {
      prisma.doctor.findFirst.mockResolvedValue(null);

      await expect(
        service.findAvailableSlots('hosp-1', 'doc-999', '2026-10-30'),
      ).rejects.toThrow(NotFoundException);
    });

    it('returns slots for doctor on valid date', async () => {
      prisma.doctor.findFirst.mockResolvedValue({ id: 'doc-1' });
      prisma.appointmentSlot.findMany.mockResolvedValue([
        { id: 'slot-1', date: '2026-10-30', time: '10:00', period: 'MORNING', isAvailable: true },
      ]);

      const slots = await service.findAvailableSlots('hosp-1', 'doc-1', '2026-10-30');
      expect(slots).toHaveLength(1);
      expect(slots[0]?.time).toBe('10:00');
    });
  });
});
