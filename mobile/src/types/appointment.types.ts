export type ConsultationMode = 'IN_PERSON' | 'VIDEO';

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CHECKED_IN'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED';

export interface ActiveAppointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  clinicId: string;
  clinicName: string;
  wing: string | null;
  floor: string | null;
  date: string;
  timeSlot: string;
  mode: ConsultationMode;
  tokenNumber: number;
  status: AppointmentStatus;
  boardingPassGenerated: boolean;
  /** null = self; non-null = family member ID */
  bookingForId: string | null;
}

export interface PendingBookingDraft {
  doctorId: string;
  selectedDate: string;
  selectedSlotId: string;
  selectedPatientId: string;
  mode: ConsultationMode;
}
