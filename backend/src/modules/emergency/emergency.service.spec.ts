import { Test, TestingModule } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { EmergencyService } from './emergency.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('EmergencyService', () => {
  let service: EmergencyService;
  let prisma: {
    emergencyService: {
      findMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      emergencyService: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmergencyService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<EmergencyService>(EmergencyService);
  });

  describe('getDirectory', () => {
    it('returns emergency directory entries for active hospital', async () => {
      const mockDirectory = [
        {
          id: 'es-1',
          hospitalId: 'hosp-1',
          name: 'Ambulance Hotline',
          phoneNumber: '108',
          serviceType: 'AMBULANCE',
          is24x7: true,
        },
      ];

      prisma.emergencyService.findMany.mockResolvedValue(mockDirectory);

      const result = await service.getDirectory('hosp-1');
      expect(result).toEqual(mockDirectory);
      expect(prisma.emergencyService.findMany).toHaveBeenCalledWith({
        where: { hospitalId: 'hosp-1', hospital: { status: 'ACTIVE' } },
        orderBy: [{ serviceType: 'asc' }, { name: 'asc' }],
      });
    });
  });

  describe('triggerSos', () => {
    it('throws ServiceUnavailableException when dispatch provider is unconfigured', async () => {
      await expect(service.triggerSos('hosp-1', 'pat-1', 12.97, 77.59)).rejects.toThrow(
        ServiceUnavailableException,
      );
    });
  });
});
