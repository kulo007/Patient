/**
 * Operations Domain Service
 * 
 * Interacts with backend OperationsController endpoints:
 * - GET /v1/hospital/operations (snapshot or filtered list)
 * - POST /v1/hospital/operations (unified action dispatcher)
 * - GET /v1/hospital/analytics/trends (volume trends for appointments and walk-ins)
 */

import { ApiClient } from '@/src/lib/api-client';
import {
  OperationsSnapshot,
  DoctorItem,
  AppointmentItem,
  QueueTokenItem,
  BedAvailability,
  SOSTicket,
  DelayNotice,
  RegisteredPatientItem,
} from '@/src/types/hospital';

export interface VolumeTrendsPoint {
  day: string;
  volume: number;
  date: string;
}

export interface VolumeTrendsResponse {
  range: number;
  tab: 'appt' | 'walkin';
  totalVolume: number;
  data: VolumeTrendsPoint[];
}

export interface BookWalkInPayload {
  pt: string;
  doc: number;
  time: string;
  mode?: 'In-person' | 'Video';
}

export interface AddDoctorPayload {
  name: string;
  spec: string;
  room: string;
  fee: number;
  days: string;
  slot: number;
}

export interface UpdateDoctorPayload {
  name?: string;
  spec?: string;
  room?: string;
  fee?: number;
  days?: string;
  slot?: number;
  status?: 'Active' | 'Suspended' | 'Archived';
}

export class OperationsService {
  /**
   * Fetch full hospital operational snapshot
   */
  public static async getSnapshot(signal?: AbortSignal): Promise<OperationsSnapshot> {
    return ApiClient.get<OperationsSnapshot>('/hospital/operations', { type: 'all' }, { signal });
  }

  /**
   * Fetch volume trends for appointments or walk-ins across 7, 30, or 90 days
   */
  public static async getVolumeTrends(
    range: number = 30,
    tab: 'appt' | 'walkin' = 'appt',
    signal?: AbortSignal,
  ): Promise<VolumeTrendsResponse> {
    return ApiClient.get<VolumeTrendsResponse>(
      '/hospital/analytics/trends',
      { range, tab },
      { signal },
    );
  }

  /**
   * Book a walk-in patient with sequential token generation
   */
  public static async bookWalkIn(
    payload: BookWalkInPayload,
  ): Promise<{ appointment: AppointmentItem; token: number }> {
    return ApiClient.post<{ appointment: AppointmentItem; token: number }>('/hospital/operations', {
      action: 'book-walk-in',
      ...payload,
    });
  }

  /**
   * Check in an existing scheduled appointment and issue an OPD token
   */
  public static async checkInAppointment(
    appointmentId: number,
  ): Promise<{ appointment: AppointmentItem; token: number }> {
    return ApiClient.post<{ appointment: AppointmentItem; token: number }>('/hospital/operations', {
      action: 'check-in',
      id: appointmentId,
    });
  }

  /**
   * Set appointment status (e.g., In progress, Completed, Cancelled)
   */
  public static async setAppointmentStatus(
    id: number,
    status: AppointmentItem['status'],
    reason?: string,
  ): Promise<{ appointment: AppointmentItem }> {
    return ApiClient.post<{ appointment: AppointmentItem }>('/hospital/operations', {
      action: 'set-status',
      id,
      status,
      reason,
    });
  }

  /**
   * Advance queue for a doctor: Complete serving patient and call next waiting patient
   */
  public static async callNextToken(
    docId: number,
    finishState: 'COMPLETED' | 'SKIPPED' = 'COMPLETED',
  ): Promise<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }> {
    return ApiClient.post<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }>(
      '/hospital/operations',
      {
        action: 'call-next',
        docId,
        finishState,
      },
    );
  }

  /**
   * Mark currently serving token as completed
   */
  public static async completeToken(docId: number): Promise<{ ok: boolean }> {
    return ApiClient.post<{ ok: boolean }>('/hospital/operations', {
      action: 'complete-token',
      docId,
    });
  }

  /**
   * Skip absent token and call next waiting token
   */
  public static async skipToken(
    docId: number,
  ): Promise<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }> {
    return ApiClient.post<{ next: QueueTokenItem | null; queue: QueueTokenItem[] }>(
      '/hospital/operations',
      {
        action: 'skip-token',
        docId,
      },
    );
  }

  /**
   * Broadcast operational delay notice to waiting patients
   */
  public static async broadcastDelay(min: number, msg: string): Promise<DelayNotice> {
    return ApiClient.post<DelayNotice>('/hospital/operations', {
      action: 'broadcast-delay',
      min,
      msg,
    });
  }

  /**
   * Clear active delay notice
   */
  public static async clearDelay(): Promise<{ ok: boolean }> {
    return ApiClient.post<{ ok: boolean }>('/hospital/operations', {
      action: 'clear-delay',
    });
  }

  /**
   * Register a new clinician
   */
  public static async addDoctor(payload: AddDoctorPayload): Promise<{ doc: DoctorItem }> {
    return ApiClient.post<{ doc: DoctorItem }>('/hospital/operations', {
      action: 'add-doctor',
      ...payload,
    });
  }

  /**
   * Update clinician details
   */
  public static async updateDoctor(
    id: number,
    payload: UpdateDoctorPayload,
  ): Promise<{ doc: DoctorItem }> {
    return ApiClient.post<{ doc: DoctorItem }>('/hospital/operations', {
      action: 'update-doctor',
      id,
      ...payload,
    });
  }

  /**
   * Toggle doctor status between Active and Suspended
   */
  public static async toggleDoctorStatus(id: number): Promise<{ doc: DoctorItem }> {
    return ApiClient.post<{ doc: DoctorItem }>('/hospital/operations', {
      action: 'toggle-doctor',
      id,
    });
  }

  /**
   * Archive a doctor
   */
  public static async archiveDoctor(id: number): Promise<{ ok: boolean }> {
    return ApiClient.post<{ ok: boolean }>('/hospital/operations', {
      action: 'archive-doctor',
      id,
    });
  }

  /**
   * Increment/decrement bed availability
   */
  public static async updateBed(index: number, delta: number): Promise<{ bed: BedAvailability }> {
    return ApiClient.post<{ bed: BedAvailability }>('/hospital/operations', {
      action: 'update-bed',
      index,
      delta,
    });
  }

  /**
   * Increment/decrement blood bank stock units
   */
  public static async updateBlood(
    group: string,
    delta: number,
  ): Promise<{ group: string; units: number }> {
    return ApiClient.post<{ group: string; units: number }>('/hospital/operations', {
      action: 'update-blood',
      group,
      delta,
    });
  }

  /**
   * Advance SOS ambulance triage stage
   */
  public static async advanceSos(id: string): Promise<{ sos: SOSTicket }> {
    return ApiClient.post<{ sos: SOSTicket }>('/hospital/operations', {
      action: 'advance-sos',
      id,
    });
  }

  /**
   * List registered patients in hospital directory
   */
  public static async getPatients(signal?: AbortSignal): Promise<{ patients: RegisteredPatientItem[] }> {
    return ApiClient.get<{ patients: RegisteredPatientItem[] }>(
      '/hospital/operations',
      { type: 'patients' },
      { signal },
    );
  }

  /**
   * Register a new patient in directory
   */
  public static async registerPatient(data: {
    name: string;
    phone: string;
    gender: string;
    bloodGroup?: string;
    abhaId?: string;
  }): Promise<{ patient: RegisteredPatientItem }> {
    return ApiClient.post<{ patient: RegisteredPatientItem }>('/hospital/operations', {
      action: 'register-patient',
      ...data,
    });
  }
}
