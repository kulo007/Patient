/**
 * EasyMedic Hospital Operations & Administration Data Types
 */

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

export type AppointmentStatus =
  | 'Scheduled'
  | 'Checked-in'
  | 'In progress'
  | 'Completed'
  | 'Cancelled';

export interface AppointmentItem {
  id: number;
  dbId?: string;
  pt: string;
  doc: number;
  time: string;
  mode: 'In-person' | 'Video';
  status: AppointmentStatus;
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

export interface OperationsSnapshot {
  doctors: DoctorItem[];
  appointments: AppointmentItem[];
  queue: QueueTokenItem[];
  beds: BedAvailability[];
  blood: Record<string, number>;
  sos: SOSTicket[];
  delay: DelayNotice | null;
}

export interface HospitalProfile {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  contactEmail: string;
  email?: string;
  emergencyPhone: string;
  ambulanceHotline: string;
  isAvailable24x7: boolean;
  activeStatus: string;
}

export interface DepartmentItem {
  id: string;
  name: string;
  code?: string;
  headDoctor?: string;
  doctorCount: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface SpecialtyItem {
  id: string;
  name: string;
  code?: string;
  doctorCount: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
}

export interface TariffItem {
  id: string;
  name: string;
  code: string;
  department: string;
  mode: 'IN_PERSON' | 'VIDEO' | 'BOTH';
  durationMinutes: number;
  feeMinor: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface MedicalRecordItem {
  id: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  category: 'PRESCRIPTION' | 'LAB_REPORT' | 'DISCHARGE_SUMMARY' | 'SCAN_IMAGING';
  title: string;
  date: string;
  fileFormat: string;
  fileSize: string;
  isAbhaSynced: boolean;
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

export interface StaffRoleItem {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  permissionsCount: number;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
  joinedDate: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  actor: string;
  resource: string;
  outcome: 'SUCCESS' | 'FAILURE';
  timestamp: string;
  ipAddress: string;
}
