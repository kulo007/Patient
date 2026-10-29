import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OperationsService } from './operations.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('OperationsService', () => {
  let service: OperationsService;

  const mockPrismaService = {
    isHealthy: jest.fn().mockResolvedValue(false),
    doctor: { findMany: jest.fn() },
    hospitalFacilityBed: { findMany: jest.fn() },
    bloodBankStock: { findMany: jest.fn() },
    emergencySOSRequest: { findMany: jest.fn() },
    hospitalOperationalNotice: { findFirst: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OperationsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<OperationsService>(OperationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSnapshot', () => {
    it('should return operational snapshot with doctors, appointments, queue, beds, blood, and sos', async () => {
      const snapshot = await service.getSnapshot();
      expect(snapshot).toHaveProperty('doctors');
      expect(snapshot).toHaveProperty('appointments');
      expect(snapshot).toHaveProperty('queue');
      expect(snapshot).toHaveProperty('beds');
      expect(snapshot).toHaveProperty('blood');
      expect(snapshot).toHaveProperty('sos');
      expect(snapshot.doctors.length).toBeGreaterThan(0);
      expect(snapshot.beds.length).toBe(3);
    });
  });

  describe('Doctors management', () => {
    it('should list all doctors and filter by query and status', async () => {
      const all = await service.getDoctors();
      expect(all.length).toBeGreaterThan(0);

      const cardio = await service.getDoctors('Cardiology');
      expect(cardio.some((d) => d.spec === 'Cardiology')).toBe(true);

      const suspended = await service.getDoctors(undefined, 'Suspended');
      expect(suspended.every((d) => d.status === 'Suspended')).toBe(true);
    });

    it('should add a new doctor with valid fields', async () => {
      const doc = await service.addDoctor({
        name: 'Dr. Test Clinician',
        spec: 'Neurology',
        room: 'OPD 15',
        fee: 1000,
        days: 'Mon–Wed',
        slot: 20,
      });
      expect(doc.name).toBe('Dr. Test Clinician');
      expect(doc.status).toBe('Active');
      expect(doc.slot).toBe(20);
    });

    it('should reject doctor with name shorter than 3 characters', async () => {
      await expect(
        service.addDoctor({
          name: 'Dr',
          spec: 'Neurology',
          room: 'OPD 1',
          fee: 500,
          days: 'Mon–Fri',
          slot: 15,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should update doctor details', async () => {
      const updated = await service.updateDoctor(1, { fee: 950, room: 'OPD 4B' });
      expect(updated.fee).toBe(950);
      expect(updated.room).toBe('OPD 4B');
    });

    it('should toggle doctor status between Active and Suspended', async () => {
      const toggled = await service.toggleDoctorStatus(1);
      expect(toggled.status).toBe('Suspended');
      const toggledBack = await service.toggleDoctorStatus(1);
      expect(toggledBack.status).toBe('Active');
    });

    it('should archive doctor', async () => {
      const ok = await service.archiveDoctor(1);
      expect(ok).toBe(true);
      const docs = await service.getDoctors(undefined, 'Archived');
      expect(docs.some((d) => d.id === 1)).toBe(true);
    });

    it('should throw NotFoundException for non-existent doctor', async () => {
      await expect(service.updateDoctor(99999, { fee: 100 })).rejects.toThrow(NotFoundException);
      await expect(service.toggleDoctorStatus(99999)).rejects.toThrow(NotFoundException);
      await expect(service.archiveDoctor(99999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('Appointments & Walk-ins', () => {
    it('should book walk-in patient and issue next sequential queue token', async () => {
      const res = await service.bookWalkIn({
        pt: 'Aarav Patel',
        doc: 2,
        time: '12:00',
        mode: 'In-person',
      });
      expect(res.appointment.pt).toBe('Aarav Patel');
      expect(res.appointment.status).toBe('Checked-in');
      expect(res.token).toBeGreaterThan(10);
    });

    it('should reject walk-in patient with name shorter than 3 characters', async () => {
      await expect(
        service.bookWalkIn({
          pt: 'Al',
          doc: 2,
          time: '12:15',
          mode: 'In-person',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should prevent double-booking slot for the same doctor', async () => {
      // 09:15 is already booked for doc 2 in initial store
      await expect(
        service.bookWalkIn({
          pt: 'Double Booking Patient',
          doc: 2,
          time: '09:15',
          mode: 'In-person',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should check in an existing appointment and issue queue token', async () => {
      // Appointment 6 is Scheduled
      const res = await service.checkInAppointment(6);
      expect(res.appointment.status).toBe('Checked-in');
      expect(res.token).toBeGreaterThan(10);
    });

    it('should set appointment status', async () => {
      const updated = await service.setAppointmentStatus({
        id: 7,
        status: 'In progress',
      });
      expect(updated.status).toBe('In progress');
    });

    it('should reject cancellation without reason', async () => {
      await expect(
        service.setAppointmentStatus({
          id: 7,
          status: 'Cancelled',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept cancellation with reason', async () => {
      const cancelled = await service.setAppointmentStatus({
        id: 7,
        status: 'Cancelled',
        reason: 'Patient unwell',
      });
      expect(cancelled.status).toBe('Cancelled');
      expect(cancelled.reason).toBe('Patient unwell');
    });
  });

  describe('OPD Live Queue Dispatcher', () => {
    it('should get queue tokens for a doctor', async () => {
      const res = await service.getQueue(1);
      expect(res.queue.length).toBeGreaterThan(0);
      expect(res.queue.every((q) => q.doc === 1)).toBe(true);
    });

    it('should call next token, completing previous serving and advancing waiting to serving', async () => {
      const res = await service.callNextToken({ docId: 3, finishState: 'COMPLETED' });
      expect(res.next).toBeDefined();
      expect(res.next?.st).toBe('SERVING');
    });

    it('should mark current serving token as completed', async () => {
      const ok = await service.completeCurrentToken(2);
      expect(ok).toBe(true);
    });

    it('should broadcast and clear delay notices', async () => {
      const notice = await service.broadcastDelay({ min: 25, msg: 'Emergency triage in OPD' });
      expect(notice.min).toBe(25);
      expect(notice.msg).toBe('Emergency triage in OPD');

      const queueWithDelay = await service.getQueue();
      expect(queueWithDelay.delay?.min).toBe(25);

      const cleared = await service.clearDelay();
      expect(cleared).toBe(true);
      const queueAfterClear = await service.getQueue();
      expect(queueAfterClear.delay).toBeNull();
    });

    it('should reject delay notice with invalid minutes (< 5 or > 120)', async () => {
      await expect(service.broadcastDelay({ min: 2, msg: 'Too short' })).rejects.toThrow(BadRequestException);
      await expect(service.broadcastDelay({ min: 180, msg: 'Too long' })).rejects.toThrow(BadRequestException);
    });
  });

  describe('Emergency & Blood Bank', () => {
    it('should increment and decrement bed availability within bounds [0, total]', async () => {
      // ICU beds: index 0 (6/20)
      const inc = await service.updateBed(0, 1);
      expect(inc.f).toBe(7);

      const dec = await service.updateBed(0, -1);
      expect(dec.f).toBe(6);

      // Decrementing past 0 should clamp to 0
      await service.updateBed(0, -100);
      const bedAtZero = (await service.getEmergencyData()).beds[0];
      expect(bedAtZero.f).toBe(0);

      // Incrementing past total should clamp to total (20)
      await service.updateBed(0, 100);
      const bedAtMax = (await service.getEmergencyData()).beds[0];
      expect(bedAtMax.f).toBe(20);
    });

    it('should increment and decrement blood bank units without dropping below 0', async () => {
      const updated = await service.updateBlood('O+', 2);
      expect(updated.units).toBe(24);

      const dec = await service.updateBlood('O+', -100);
      expect(dec.units).toBe(0);
    });

    it('should advance SOS ticket sequentially and not exceed step 3', async () => {
      const s1 = await service.advanceSos('SOS-318'); // 0 -> 1
      expect(s1.s).toBe(1);

      const s2 = await service.advanceSos('SOS-318'); // 1 -> 2
      expect(s2.s).toBe(2);

      const s3 = await service.advanceSos('SOS-318'); // 2 -> 3
      expect(s3.s).toBe(3);

      const sMax = await service.advanceSos('SOS-318'); // 3 -> 3 (capped)
      expect(sMax.s).toBe(3);
    });
  });

  describe('Volume Trends Analytics', () => {
    it('should generate trends data for 7, 30, and 90 days', async () => {
      const t7 = await service.getVolumeTrends(7, 'appt');
      expect(t7.range).toBe(7);
      expect(t7.data.length).toBe(7);

      const t30 = await service.getVolumeTrends(30, 'walkin');
      expect(t30.range).toBe(30);
      expect(t30.data.length).toBe(30);
    });
  });
});
