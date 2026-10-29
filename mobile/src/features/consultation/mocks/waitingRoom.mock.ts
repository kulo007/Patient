export type ReadinessState = 'CHECKING' | 'READY' | 'ERROR';

export interface DeviceDiagnostics {
  network: ReadinessState;
  audio: ReadinessState;
  video: ReadinessState;
  healthLink: ReadinessState;
}

export interface WaitingRoomSession {
  sessionId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatarUrl?: string | null;
  status: 'WAITING_FOR_DOCTOR' | 'DOCTOR_READY' | 'COMPLETED';
  positionInQueue: number;
  estimatedWaitMinutes: number;
  diagnostics: DeviceDiagnostics;
}

export const mockWaitingRoomSession: WaitingRoomSession = {
  sessionId: 'sess_9921',
  doctorName: 'Dr. Sarah Jenkins',
  doctorSpecialty: 'Cardiologist',
  doctorAvatarUrl: null,
  status: 'DOCTOR_READY',
  positionInQueue: 1,
  estimatedWaitMinutes: 2,
  diagnostics: {
    network: 'READY',
    audio: 'READY',
    video: 'READY',
    healthLink: 'READY',
  },
};
