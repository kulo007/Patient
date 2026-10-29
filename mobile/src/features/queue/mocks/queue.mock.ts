import { DoctorStatus, ConnectionStatus } from '@/store/queue.store';

export type QueueStepStatus = 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';

export interface QueueTimelineStep {
  id: string;
  title: string;
  time: string;
  status: QueueStepStatus;
  description: string;
}

export interface DetailedQueueSnapshot {
  appointmentId: string;
  myTokenNumber: number;
  currentlyServing: number;
  tokensAhead: number;
  estimatedWaitMinutes: number;
  recommendedArrivalTime: string;
  doctorName: string;
  doctorSpecialty: string;
  clinicName: string;
  roomNumber: string;
  doctorStatus: DoctorStatus;
  delayMinutes: number | null;
  connectionStatus: ConnectionStatus;
  timeline: QueueTimelineStep[];
  acknowledged: boolean;
}

export const mockQueueSnapshot: DetailedQueueSnapshot = {
  appointmentId: '14',
  myTokenNumber: 14,
  currentlyServing: 11,
  tokensAhead: 3,
  estimatedWaitMinutes: 12,
  recommendedArrivalTime: '10:20 AM',
  doctorName: 'Dr. Sarah Jenkins',
  doctorSpecialty: 'Cardiologist',
  clinicName: 'Apollo Multispecialty Clinic',
  roomNumber: 'Room 204 (2nd Floor)',
  doctorStatus: 'ON_TIME',
  delayMinutes: null,
  connectionStatus: 'CONNECTED',
  timeline: [
    {
      id: 'step_1',
      title: 'Appointment Booked',
      time: '09:00 AM',
      status: 'COMPLETED',
      description: 'Token #14 issued for Cardiology',
    },
    {
      id: 'step_2',
      title: 'Clinic Check-in',
      time: '10:00 AM',
      status: 'COMPLETED',
      description: 'Arrived & Verified at OPD Reception',
    },
    {
      id: 'step_3',
      title: 'Queue Position',
      time: '10:15 AM',
      status: 'IN_PROGRESS',
      description: 'Currently Serving #11 • 3 patients ahead',
    },
    {
      id: 'step_4',
      title: 'Doctor Consultation',
      time: 'Est. 10:30 AM',
      status: 'UPCOMING',
      description: 'Room 204 with Dr. Sarah Jenkins',
    },
  ],
  acknowledged: false,
};
