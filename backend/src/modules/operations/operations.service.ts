import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  BookWalkInDto,
  SetAppointmentStatusDto,
  CallNextTokenDto,
  BroadcastDelayDto,
  AddDoctorDto,
  UpdateDoctorDto,
  RegisterPatientDto,
} from './dto/operations.dto.js';

export interface DoctorItem {
  id: number;
  dbId?: string;
  name: string;
  spec: string;
  room: string;
  fee: number;
  days: string;
  slot: number;
  status: 'Active' | 'Suspended' | 'Archived';
}

export interface AppointmentItem {
  id: number;
  dbId?: string;
  pt: string;
  doc: number;
  time: string;
  mode: 'In-person' | 'Video';
  status: 'Scheduled' | 'Checked-in' | 'In progress' | 'Completed' | 'Cancelled';
  reason?: string;
}

export interface QueueTokenItem {
  doc: number;
  tok: number;
  pt: string;
  st: 'WAITING' | 'SERVING' | 'COMPLETED' | 'SKIPPED';
}

export interface BedAvailability {
  n: string;
  f: number;
  t: number;
}

export interface SOSTicket {
  id: string;
  w: string;
  s: number; // 0: Dispatched, 1: En route, 2: Arrived, 3: Handed over
}

export interface DelayNotice {
  min: number;
  msg: string;
  timestamp: string;
}

export interface RegisteredPatientItem {
  id: string;
  name: string;
  phone: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  bloodGroup: string;
  abhaId?: string;
  abhaLinked?: boolean;
  medicalId?: string;
  avatarUrl?: string;
  dob?: string;
  email?: string;
  address?: string;
  emergencyContact?: string;
  visits: number;
  lastVisit: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface OperationsSnapshot {
  doctors: DoctorItem[];
  appointments: AppointmentItem[];
  queue: QueueTokenItem[];
  beds: BedAvailability[];
  blood: Record<string, number>;
  sos: SOSTicket[];
  delay: DelayNotice | null;
}

@Injectable()
export class OperationsService {
  private readonly logger = new Logger(OperationsService.name);

  // In-memory fallback / cache cache for fast access and fallback when DB is in development mode
  private memoryDoctors: DoctorItem[] = [
    { id: 1, name: 'Dr. Priya Raman', spec: 'Cardiology', room: 'OPD 4', fee: 800, days: 'Mon–Sat', slot: 15, status: 'Active' },
    { id: 2, name: 'Dr. Karthik Subramanian', spec: 'General Medicine', room: 'OPD 1', fee: 500, days: 'Mon–Sat', slot: 10, status: 'Active' },
    { id: 3, name: 'Dr. Neha Gupta', spec: 'Pediatrics', room: 'OPD 7', fee: 600, days: 'Mon–Fri', slot: 15, status: 'Active' },
    { id: 4, name: 'Dr. Sameer Khan', spec: 'Orthopedics', room: 'OPD 9', fee: 900, days: 'Tue–Sun', slot: 20, status: 'Active' },
    { id: 5, name: 'Dr. Anand Pillai', spec: 'Dermatology', room: 'OPD 12', fee: 700, days: 'Mon–Fri', slot: 15, status: 'Active' },
    { id: 6, name: 'Dr. Rekha Menon', spec: 'Gynecology', room: 'OPD 6', fee: 750, days: 'Mon–Sat', slot: 15, status: 'Suspended' },
  ];

  private memoryAppointments: AppointmentItem[] = [
    { id: 1, pt: 'Meena Raj', doc: 1, time: '09:00', mode: 'In-person', status: 'Completed' },
    { id: 2, pt: 'Arun Kumar', doc: 2, time: '09:15', mode: 'In-person', status: 'Completed' },
    { id: 3, pt: 'Fatima Sheikh', doc: 3, time: '09:30', mode: 'In-person', status: 'Completed' },
    { id: 4, pt: 'Rohan Iyer', doc: 4, time: '09:45', mode: 'Video', status: 'In progress' },
    { id: 5, pt: 'Lakshmi Devi', doc: 5, time: '10:00', mode: 'In-person', status: 'Checked-in' },
    { id: 6, pt: 'Vikram Singh', doc: 1, time: '10:15', mode: 'In-person', status: 'Scheduled' },
    { id: 7, pt: 'Divya Menon', doc: 2, time: '10:30', mode: 'In-person', status: 'Scheduled' },
    { id: 8, pt: 'Suresh Babu', doc: 3, time: '10:45', mode: 'Video', status: 'Scheduled' },
    { id: 9, pt: 'Anitha Nair', doc: 4, time: '11:00', mode: 'In-person', status: 'Cancelled', reason: 'Patient requested' },
    { id: 10, pt: 'Imran Khan', doc: 5, time: '11:15', mode: 'In-person', status: 'Scheduled' },
    { id: 11, pt: 'Kavya Rao', doc: 1, time: '11:30', mode: 'In-person', status: 'Scheduled' },
    { id: 12, pt: 'Prakash Jain', doc: 2, time: '11:45', mode: 'Video', status: 'Scheduled' },
  ];

  private memoryQueue: QueueTokenItem[] = [];

  private memoryBeds: BedAvailability[] = [
    { n: 'ICU beds', f: 6, t: 20 },
    { n: 'Casualty beds', f: 11, t: 30 },
    { n: 'Ventilators', f: 3, t: 10 },
  ];

  private memoryBlood: Record<string, number> = {
    'A+': 14,
    'A-': 3,
    'B+': 18,
    'B-': 2,
    'O+': 22,
    'O-': 4,
    'AB+': 6,
    'AB-': 1,
  };

  private memorySos: SOSTicket[] = [
    { id: 'SOS-318', w: 'Road accident near bus stand', s: 0 },
    { id: 'SOS-317', w: 'Chest pain at home, 62 y', s: 1 },
    { id: 'SOS-316', w: 'Fall injury, school ground', s: 2 },
  ];

  private memoryDelay: DelayNotice | null = null;

  private memoryPatients: RegisteredPatientItem[] = [
    {
      id: 'pat-1',
      name: 'Meena Raj',
      phone: '+919876543210',
      gender: 'FEMALE',
      bloodGroup: 'B+',
      dob: '1992-04-18',
      email: 'meena.raj@gmail.com',
      medicalId: 'MED-90214',
      abhaId: 'meena.raj@abdm',
      abhaLinked: true,
      address: 'No 45, Anna Salai, Chennai, TN - 600002',
      emergencyContact: '+919876543299 (Spouse - Rajesh)',
      visits: 6,
      lastVisit: 'Today',
      status: 'ACTIVE',
    },
    {
      id: 'pat-2',
      name: 'Arun Kumar',
      phone: '+919876543211',
      gender: 'MALE',
      bloodGroup: 'O+',
      dob: '1988-11-23',
      email: 'arun.k@yahoo.com',
      medicalId: 'MED-78321',
      abhaId: 'arun.k@abdm',
      abhaLinked: true,
      address: 'Flat 3B, Lake View Apts, Velachery, Chennai, TN - 600042',
      emergencyContact: '+919876543288 (Brother - Vignesh)',
      visits: 4,
      lastVisit: 'Today',
      status: 'ACTIVE',
    },
    {
      id: 'pat-3',
      name: 'Fatima Sheikh',
      phone: '+919876543212',
      gender: 'FEMALE',
      bloodGroup: 'A+',
      dob: '1996-07-09',
      email: 'fatima.sheikh@outlook.com',
      medicalId: 'MED-65239',
      abhaId: 'fatima.s@abdm',
      abhaLinked: true,
      address: '12th Cross, Indiranagar, Bangalore, KA - 560038',
      emergencyContact: '+919876543277 (Father - Tariq)',
      visits: 2,
      lastVisit: 'Yesterday',
      status: 'ACTIVE',
    },
    {
      id: 'pat-4',
      name: 'Rohan Iyer',
      phone: '+919876543213',
      gender: 'MALE',
      bloodGroup: 'AB+',
      dob: '1990-02-14',
      email: 'rohan.iyer@gmail.com',
      medicalId: 'MED-54128',
      abhaId: 'rohan.iyer@abdm',
      abhaLinked: true,
      address: 'Plot 7, T Nagar, Chennai, TN - 600017',
      emergencyContact: '+919876543266 (Spouse - Priya)',
      visits: 8,
      lastVisit: 'Today',
      status: 'ACTIVE',
    },
    {
      id: 'pat-5',
      name: 'Lakshmi Devi',
      phone: '+919876543214',
      gender: 'FEMALE',
      bloodGroup: 'O-',
      dob: '1965-09-30',
      email: 'lakshmi.devi@gmail.com',
      medicalId: 'MED-43109',
      abhaId: 'lakshmi.d@abdm',
      abhaLinked: true,
      address: '88 Gandhi Road, Madurai, TN - 625001',
      emergencyContact: '+919876543255 (Son - Karthik)',
      visits: 3,
      lastVisit: '2 days ago',
      status: 'ACTIVE',
    },
    {
      id: 'pat-6',
      name: 'Vikram Singh',
      phone: '+919876543215',
      gender: 'MALE',
      bloodGroup: 'B+',
      dob: '1984-12-05',
      email: 'vikram.singh@gmail.com',
      medicalId: 'MED-32098',
      abhaId: 'vikram.s@abdm',
      abhaLinked: false,
      address: '24 MG Road, Coimbatore, TN - 641001',
      emergencyContact: '+919876543244 (Friend - Rahul)',
      visits: 1,
      lastVisit: '3 days ago',
      status: 'ACTIVE',
    },
  ];

  constructor(private readonly prisma: PrismaService) {
    // Initialize default queue tokens from doctors
    const pts = ['Meena Raj', 'Arun Kumar', 'Fatima Sheikh', 'Rohan Iyer', 'Lakshmi Devi', 'Vikram Singh', 'Divya Menon', 'Suresh Babu', 'Anitha Nair', 'Imran Khan', 'Kavya Rao', 'Prakash Jain'];
    [1, 2, 3, 4].forEach((d) => {
      for (let k = 0; k < 6; k++) {
        this.memoryQueue.push({
          doc: d,
          tok: 11 + k,
          pt: pts[(d * 3 + k) % 12],
          st: k < 2 ? 'COMPLETED' : k === 2 ? 'SERVING' : 'WAITING',
        });
      }
    });
  }

  private async isDbConnected(): Promise<boolean> {
    try {
      return await this.prisma.isHealthy();
    } catch {
      return false;
    }
  }

  // ─── Operational Snapshot ───────────────────────────────────────────────────
  async getSnapshot(hospitalId?: string): Promise<OperationsSnapshot> {
    const dbOk = await this.isDbConnected();
    const targetHospitalId = hospitalId || 'hosp_apollo_01';
    if (dbOk) {
      try {
        const [doctors, beds, bloodStocks, sosRequests, delayNotice] = await Promise.all([
          this.prisma.doctor.findMany({ where: { hospitalId: targetHospitalId }, orderBy: { createdAt: 'desc' } }),
          this.prisma.hospitalFacilityBed.findMany({ where: { hospitalId: targetHospitalId } }),
          this.prisma.bloodBankStock.findMany({ where: { hospitalId: targetHospitalId } }),
          this.prisma.emergencySOSRequest.findMany({ where: { hospitalId: targetHospitalId }, orderBy: { createdAt: 'desc' }, take: 10 }),
          this.prisma.hospitalOperationalNotice.findFirst({ where: { hospitalId: targetHospitalId, isActive: true }, orderBy: { createdAt: 'desc' } }),
        ]);

        if (doctors.length > 0) {
          const bloodMap: Record<string, number> = {};
          bloodStocks.forEach((b) => (bloodMap[b.bloodGroup] = b.unitsCount));

          return {
            doctors: doctors.map((d, index) => ({
              id: index + 1,
              dbId: d.id,
              name: d.name,
              spec: d.specialty,
              room: d.room || 'OPD 1',
              fee: d.consultationFee,
              days: d.workingDays || 'Mon–Sat',
              slot: d.slotDuration || 15,
              status: d.status === 'ACTIVE' ? 'Active' : d.status === 'SUSPENDED' ? 'Suspended' : 'Archived',
            })),
            appointments: this.memoryAppointments,
            queue: this.memoryQueue,
            beds: beds.map((b) => ({ n: b.name, f: b.freeCount, t: b.totalCount })),
            blood: Object.keys(bloodMap).length > 0 ? bloodMap : this.memoryBlood,
            sos: sosRequests.map((s) => ({ id: s.ticketCode, w: s.description, s: s.stepIndex })),
            delay: delayNotice ? { min: delayNotice.delayMinutes, msg: delayNotice.message, timestamp: delayNotice.createdAt.toISOString() } : null,
          };
        }
      } catch (err) {
        this.logger.warn(`Failed reading live DB snapshot: ${String(err)}`);
      }
    }

    return {
      doctors: this.memoryDoctors,
      appointments: this.memoryAppointments,
      queue: this.memoryQueue,
      beds: this.memoryBeds,
      blood: this.memoryBlood,
      sos: this.memorySos,
      delay: this.memoryDelay,
    };
  }

  // ─── Doctors ────────────────────────────────────────────────────────────────
  async getDoctors(query?: string, status?: string): Promise<DoctorItem[]> {
    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const dbDoctors = await this.prisma.doctor.findMany({
          where: {
            hospitalId: 'hosp_apollo_01',
            status: status && status !== 'all' ? status.toUpperCase() : undefined,
            name: query ? { contains: query } : undefined,
          },
          orderBy: { createdAt: 'desc' },
        });
        if (dbDoctors.length > 0) {
          return dbDoctors.map((d, index) => ({
            id: index + 1,
            dbId: d.id,
            name: d.name,
            spec: d.specialty,
            room: d.room || 'OPD 1',
            fee: d.consultationFee,
            days: d.workingDays || 'Mon–Sat',
            slot: d.slotDuration || 15,
            status: d.status === 'ACTIVE' ? 'Active' : d.status === 'SUSPENDED' ? 'Suspended' : 'Archived',
          }));
        }
      } catch (err) {
        this.logger.warn(`Failed reading doctors from database: ${String(err)}`);
      }
    }

    let list = this.memoryDoctors;
    if (status && status !== 'all') {
      list = list.filter((d) => d.status.toLowerCase() === status.toLowerCase());
    }
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(q) || d.spec.toLowerCase().includes(q));
    }
    return list;
  }

  async addDoctor(dto: AddDoctorDto): Promise<DoctorItem> {
    if (!dto.name || dto.name.trim().length < 3) {
      throw new BadRequestException('Doctor name must be at least 3 characters');
    }
    if (dto.fee < 0) {
      throw new BadRequestException('Consultation fee cannot be negative');
    }

    const id = Date.now();
    const doc: DoctorItem = {
      id,
      name: dto.name.trim(),
      spec: dto.spec.trim(),
      room: dto.room.trim(),
      fee: Number(dto.fee),
      days: dto.days.trim(),
      slot: Number(dto.slot),
      status: 'Active',
    };
    this.memoryDoctors.unshift(doc);

    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const defaultHosp = await this.prisma.hospital.findFirst({ select: { id: true } });
        const hospId = defaultHosp?.id || 'hosp_apollo_01';
        const dbDoc = await this.prisma.doctor.create({
          data: {
            id: `doc_${id}`,
            hospitalId: hospId,
            name: dto.name.trim(),
            title: `Consultant ${dto.spec.trim()}`,
            specialty: dto.spec.trim(),
            experienceYears: 5,
            aboutBio: `Specialist clinician in ${dto.spec.trim()}`,
            room: dto.room.trim(),
            consultationFee: Number(dto.fee),
            workingDays: dto.days.trim(),
            slotDuration: Number(dto.slot),
            status: 'ACTIVE',
          },
        });
        doc.dbId = dbDoc.id;
      } catch (err) {
        this.logger.warn(`Failed persisting doctor to database: ${String(err)}`);
      }
    }

    return doc;
  }

  async updateDoctor(id: number, dto: UpdateDoctorDto): Promise<DoctorItem> {
    const doc = this.memoryDoctors.find((d) => d.id === id);
    if (!doc) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }
    if (dto.name !== undefined) doc.name = dto.name.trim();
    if (dto.spec !== undefined) doc.spec = dto.spec.trim();
    if (dto.room !== undefined) doc.room = dto.room.trim();
    if (dto.fee !== undefined) doc.fee = Number(dto.fee);
    if (dto.days !== undefined) doc.days = dto.days.trim();
    if (dto.slot !== undefined) doc.slot = Number(dto.slot);
    if (dto.status !== undefined) doc.status = dto.status;

    const dbOk = await this.isDbConnected();
    if (dbOk && doc.dbId) {
      try {
        await this.prisma.doctor.update({
          where: { id: doc.dbId },
          data: {
            name: dto.name?.trim(),
            specialty: dto.spec?.trim(),
            room: dto.room?.trim(),
            consultationFee: dto.fee !== undefined ? Number(dto.fee) : undefined,
            workingDays: dto.days?.trim(),
            slotDuration: dto.slot !== undefined ? Number(dto.slot) : undefined,
            status: dto.status ? dto.status.toUpperCase() : undefined,
          },
        });
      } catch (err) {
        this.logger.warn(`Failed updating doctor in database: ${String(err)}`);
      }
    }

    return doc;
  }

  async toggleDoctorStatus(id: number): Promise<DoctorItem> {
    const doc = this.memoryDoctors.find((d) => d.id === id);
    if (!doc) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }
    doc.status = doc.status === 'Active' ? 'Suspended' : 'Active';

    const dbOk = await this.isDbConnected();
    if (dbOk && doc.dbId) {
      try {
        await this.prisma.doctor.update({
          where: { id: doc.dbId },
          data: {
            status: doc.status.toUpperCase(),
          },
        });
      } catch (err) {
        this.logger.warn(`Failed toggling doctor status in database: ${String(err)}`);
      }
    }

    return doc;
  }

  async archiveDoctor(id: number): Promise<boolean> {
    const doc = this.memoryDoctors.find((d) => d.id === id);
    if (!doc) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }
    doc.status = 'Archived';

    const dbOk = await this.isDbConnected();
    if (dbOk && doc.dbId) {
      try {
        await this.prisma.doctor.update({
          where: { id: doc.dbId },
          data: {
            status: 'ARCHIVED',
          },
        });
      } catch (err) {
        this.logger.warn(`Failed archiving doctor in database: ${String(err)}`);
      }
    }

    return true;
  }

  // ─── Appointments ───────────────────────────────────────────────────────────
  async getAppointments(status?: string, docId?: number | 'all'): Promise<AppointmentItem[]> {
    let list = this.memoryAppointments;
    if (status && status !== 'all') {
      list = list.filter((a) => a.status.toLowerCase() === status.toLowerCase());
    }
    if (docId && docId !== 'all') {
      list = list.filter((a) => a.doc === Number(docId));
    }
    return list;
  }

  async bookWalkIn(dto: BookWalkInDto): Promise<{ appointment: AppointmentItem; token: number }> {
    if (!dto.pt || dto.pt.trim().length < 3) {
      throw new BadRequestException('Patient name must be at least 3 characters long');
    }

    const docId = Number(dto.doc);
    const doctor = this.memoryDoctors.find((d) => d.id === docId);
    if (!doctor || doctor.status !== 'Active') {
      throw new BadRequestException('Selected doctor is inactive or not found');
    }

    // Check slot double booking
    const hasConflict = this.memoryAppointments.some(
      (a) => a.doc === docId && a.time === dto.time && a.status !== 'Cancelled',
    );
    if (hasConflict) {
      throw new BadRequestException(`Dr. ${doctor.name} already has an appointment booked at ${dto.time}`);
    }

    const id = Date.now();
    const appointment: AppointmentItem = {
      id,
      pt: dto.pt.trim(),
      doc: docId,
      time: dto.time,
      mode: dto.mode || 'In-person',
      status: 'Checked-in',
    };
    this.memoryAppointments.push(appointment);
    this.memoryAppointments.sort((a, b) => a.time.localeCompare(b.time));

    // Next sequential token
    const existingTokens = this.memoryQueue.filter((q) => q.doc === docId).map((q) => q.tok);
    const token = Math.max(10, ...existingTokens) + 1;
    this.memoryQueue.push({ doc: docId, tok: token, pt: dto.pt.trim(), st: 'WAITING' });

    return { appointment, token };
  }

  async checkInAppointment(id: number): Promise<{ appointment: AppointmentItem; token: number }> {
    const a = this.memoryAppointments.find((x) => x.id === id);
    if (!a) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }
    a.status = 'Checked-in';

    const existingTokens = this.memoryQueue.filter((q) => q.doc === a.doc).map((q) => q.tok);
    const token = Math.max(10, ...existingTokens) + 1;
    this.memoryQueue.push({ doc: a.doc, tok: token, pt: a.pt, st: 'WAITING' });

    return { appointment: a, token };
  }

  async setAppointmentStatus(dto: SetAppointmentStatusDto): Promise<AppointmentItem> {
    const id = Number(dto.id);
    const a = this.memoryAppointments.find((x) => x.id === id);
    if (!a) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    if (dto.status === 'Cancelled' && (!dto.reason || dto.reason.trim().length === 0)) {
      throw new BadRequestException('A cancellation reason must be provided');
    }

    a.status = dto.status;
    if (dto.reason) {
      a.reason = dto.reason.trim();
    }
    return a;
  }

  // ─── Queue ───────────────────────────────────────────────────────────────────
  async getQueue(docId?: number): Promise<{ queue: QueueTokenItem[]; delay: DelayNotice | null }> {
    return {
      queue: docId ? this.memoryQueue.filter((q) => q.doc === Number(docId)) : this.memoryQueue,
      delay: this.memoryDelay,
    };
  }

  async callNextToken(dto: CallNextTokenDto): Promise<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }> {
    const docId = Number(dto.docId);
    const finishState = dto.finishState || 'COMPLETED';

    const current = this.memoryQueue.find((x) => x.doc === docId && x.st === 'SERVING');
    if (current) {
      current.st = finishState;
    }

    const next = this.memoryQueue.find((x) => x.doc === docId && x.st === 'WAITING');
    if (next) {
      next.st = 'SERVING';
    }

    return { next: next || null, queue: this.memoryQueue };
  }

  async completeCurrentToken(docId: number): Promise<boolean> {
    const cur = this.memoryQueue.find((x) => x.doc === Number(docId) && x.st === 'SERVING');
    if (cur) {
      cur.st = 'COMPLETED';
      return true;
    }
    return false;
  }

  async skipCurrentToken(docId: number): Promise<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }> {
    return this.callNextToken({ docId, finishState: 'SKIPPED' });
  }

  async broadcastDelay(dto: BroadcastDelayDto): Promise<DelayNotice> {
    if (dto.min < 5 || dto.min > 120) {
      throw new BadRequestException('Delay minutes must be between 5 and 120');
    }
    this.memoryDelay = {
      min: dto.min,
      msg: dto.msg.trim(),
      timestamp: new Date().toISOString(),
    };
    return this.memoryDelay;
  }

  async clearDelay(): Promise<boolean> {
    this.memoryDelay = null;
    return true;
  }

  // ─── Emergency & Blood Bank ──────────────────────────────────────────────────
  async getEmergencyData(): Promise<{ beds: BedAvailability[]; blood: Record<string, number>; sos: SOSTicket[] }> {
    return {
      beds: this.memoryBeds,
      blood: this.memoryBlood,
      sos: this.memorySos,
    };
  }

  async updateBed(index: number, delta: number): Promise<BedAvailability> {
    const bed = this.memoryBeds[index];
    if (!bed) {
      throw new NotFoundException(`Bed index ${index} not found`);
    }
    bed.f = Math.max(0, Math.min(bed.t, bed.f + delta));

    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const bedRecord = await this.prisma.hospitalFacilityBed.findFirst({
          where: { name: bed.n, hospitalId: 'hosp_apollo_01' },
        });
        if (bedRecord) {
          await this.prisma.hospitalFacilityBed.update({
            where: { id: bedRecord.id },
            data: { freeCount: bed.f },
          });
        }
      } catch (err) {
        this.logger.warn(`Failed persisting bed update to database: ${String(err)}`);
      }
    }

    return bed;
  }

  async updateBlood(group: string, delta: number): Promise<{ group: string; units: number }> {
    if (this.memoryBlood[group] === undefined) {
      this.memoryBlood[group] = 0;
    }
    this.memoryBlood[group] = Math.max(0, this.memoryBlood[group] + delta);

    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const stockRecord = await this.prisma.bloodBankStock.findFirst({
          where: { bloodGroup: group, hospitalId: 'hosp_apollo_01' },
        });
        if (stockRecord) {
          await this.prisma.bloodBankStock.update({
            where: { id: stockRecord.id },
            data: { unitsCount: this.memoryBlood[group] },
          });
        }
      } catch (err) {
        this.logger.warn(`Failed persisting blood update to database: ${String(err)}`);
      }
    }

    return { group, units: this.memoryBlood[group] };
  }

  async advanceSos(id: string): Promise<SOSTicket> {
    const s = this.memorySos.find((x) => x.id === id);
    if (!s) {
      throw new NotFoundException(`SOS ticket ${id} not found`);
    }
    if (s.s < 3) {
      s.s++;
    }

    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const sosRecord = await this.prisma.emergencySOSRequest.findFirst({
          where: { ticketCode: id, hospitalId: 'hosp_apollo_01' },
        });
        if (sosRecord) {
          await this.prisma.emergencySOSRequest.update({
            where: { id: sosRecord.id },
            data: { stepIndex: s.s },
          });
        }
      } catch (err) {
        this.logger.warn(`Failed persisting sos update to database: ${String(err)}`);
      }
    }

    return s;
  }

  // ─── Registered Patients ─────────────────────────────────────────────────────
  async getPatients(): Promise<RegisteredPatientItem[]> {
    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const dbPatients = await this.prisma.patient.findMany({
          include: {
            user: { select: { phoneNumber: true } },
            appointments: { select: { id: true, createdAt: true } },
          },
          orderBy: { createdAt: 'desc' },
        });

        if (dbPatients && dbPatients.length > 0) {
          const bloodMap: Record<string, string> = {
            A_POSITIVE: 'A+',
            A_NEGATIVE: 'A-',
            B_POSITIVE: 'B+',
            B_NEGATIVE: 'B-',
            O_POSITIVE: 'O+',
            O_NEGATIVE: 'O-',
            AB_POSITIVE: 'AB+',
            AB_NEGATIVE: 'AB-',
          };

          const mapped: RegisteredPatientItem[] = dbPatients.map((p) => {
            const rawBg = p.bloodGroup ? String(p.bloodGroup) : 'O+';
            const friendlyBg = bloodMap[rawBg] || rawBg;
            return {
              id: p.id,
              name: p.fullName || 'Registered Patient',
              phone: p.phone || p.user?.phoneNumber || '+91 98765 00000',
              gender: (p.gender as 'MALE' | 'FEMALE' | 'OTHER') || 'MALE',
              bloodGroup: friendlyBg,
              medicalId: p.medicalId || undefined,
              abhaId: p.abhaId || undefined,
              abhaLinked: p.abhaLinked,
              avatarUrl: p.avatarUrl || undefined,
              visits: p.appointments?.length || 1,
              lastVisit: 'Recent',
              status: 'ACTIVE',
              dob: p.dob || undefined,
            };
          });

          // Merge with memoryPatients (avoid duplicates by phone or id)
          const seen = new Set<string>();
          const combined: RegisteredPatientItem[] = [];

          for (const item of [...this.memoryPatients, ...mapped]) {
            const key = item.phone || item.id;
            if (!seen.has(key)) {
              seen.add(key);
              combined.push(item);
            }
          }
          return combined;
        }
      } catch (err) {
        this.logger.warn(`Could not fetch db patients, falling back to memory: ${String(err)}`);
      }
    }

    return [...this.memoryPatients];
  }

  async registerPatient(dto: RegisterPatientDto): Promise<RegisteredPatientItem> {
    const bloodMap: Record<string, string> = {
      'A+': 'A+', 'A-': 'A-', 'B+': 'B+', 'B-': 'B-',
      'O+': 'O+', 'O-': 'O-', 'AB+': 'AB+', 'AB-': 'AB-',
      A_POSITIVE: 'A+', A_NEGATIVE: 'A-', B_POSITIVE: 'B+', B_NEGATIVE: 'B-',
      O_POSITIVE: 'O+', O_NEGATIVE: 'O-', AB_POSITIVE: 'AB+', AB_NEGATIVE: 'AB-',
    };

    const friendlyBg = dto.bloodGroup ? (bloodMap[dto.bloodGroup] || dto.bloodGroup) : 'B+';
    const statusVal: 'ACTIVE' | 'INACTIVE' = (dto.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE');

    // Check if patient with same phone already exists in memory
    const existingIndex = this.memoryPatients.findIndex(
      (p) => p.phone === dto.phone.trim() || (p.abhaId && dto.abhaId && p.abhaId === dto.abhaId.trim())
    );

    const newRecord: RegisteredPatientItem = {
      id: existingIndex >= 0 ? this.memoryPatients[existingIndex].id : `pat-${Date.now()}`,
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      gender: dto.gender as 'MALE' | 'FEMALE' | 'OTHER',
      bloodGroup: friendlyBg,
      abhaId: dto.abhaId ? dto.abhaId.trim() : undefined,
      visits: existingIndex >= 0 ? this.memoryPatients[existingIndex].visits + 1 : 1,
      lastVisit: 'Just now',
      status: statusVal,
      dob: dto.dob,
      email: dto.email,
    };

    if (existingIndex >= 0) {
      this.memoryPatients[existingIndex] = newRecord;
    } else {
      this.memoryPatients.unshift(newRecord);
    }

    // Also persist into Prisma if DB is available
    const dbOk = await this.isDbConnected();
    if (dbOk) {
      try {
        const cleanPhone = dto.phone.trim();
        let user = await this.prisma.user.findUnique({ where: { phoneNumber: cleanPhone } });
        if (!user) {
          user = await this.prisma.user.create({
            data: {
              phoneNumber: cleanPhone,
              fullName: dto.name.trim(),
              isProfileComplete: true,
              status: 'ACTIVE',
            },
          });
        }

        const dbBloodMap: Record<string, any> = {
          'A+': 'A_POSITIVE', 'A-': 'A_NEGATIVE', 'B+': 'B_POSITIVE', 'B-': 'B_NEGATIVE',
          'O+': 'O_POSITIVE', 'O-': 'O_NEGATIVE', 'AB+': 'AB_POSITIVE', 'AB-': 'AB_NEGATIVE',
          A_POSITIVE: 'A_POSITIVE', A_NEGATIVE: 'A_NEGATIVE', B_POSITIVE: 'B_POSITIVE', B_NEGATIVE: 'B_NEGATIVE',
          O_POSITIVE: 'O_POSITIVE', O_NEGATIVE: 'O_NEGATIVE', AB_POSITIVE: 'AB_POSITIVE', AB_NEGATIVE: 'AB_NEGATIVE',
        };

        const existingPatient = await this.prisma.patient.findUnique({ where: { userId: user.id } });
        if (!existingPatient) {
          await this.prisma.patient.create({
            data: {
              userId: user.id,
              fullName: dto.name.trim(),
              phone: cleanPhone,
              medicalId: `PID-${Date.now()}`,
              gender: (dto.gender as any) || 'MALE',
              bloodGroup: dto.bloodGroup ? dbBloodMap[dto.bloodGroup] : undefined,
              abhaId: dto.abhaId ? dto.abhaId.trim() : undefined,
              dob: dto.dob,
            },
          });
        }
      } catch (err) {
        this.logger.warn(`Failed persisting registered patient to DB: ${String(err)}`);
      }
    }

    return newRecord;
  }

  // ─── Analytics Trends ────────────────────────────────────────────────────────
  async getVolumeTrends(rangeDays = 30, tab: 'appt' | 'walkin' = 'appt') {
    const days = Math.min(90, Math.max(7, rangeDays));
    const data: Array<{ day: string; volume: number; date: string }> = [];
    const base = tab === 'appt' ? 18 : 12;

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      // Pseudo-random deterministic trend
      const variation = Math.round(Math.sin(i / 3) * 6 + ((i * 7) % 5));
      const volume = Math.max(2, base + variation);
      data.push({
        day: dayStr,
        volume,
        date: d.toISOString().split('T')[0],
      });
    }

    return {
      range: days,
      tab,
      totalVolume: data.reduce((acc, curr) => acc + curr.volume, 0),
      data,
    };
  }
}
