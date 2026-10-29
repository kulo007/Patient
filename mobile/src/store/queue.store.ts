import { create } from 'zustand';

/**
 * Queue Store
 *
 * Store Purpose:
 * Holds real-time OPD queue status for the patient's active token.
 * - Updated continuously via live polling or WebSocket/SSE events.
 * - Read by Home Dashboard Queue Widget & Live Queue Tracker.
 * - NOT persisted to disk — always refreshed fresh from server on launch.
 */

export type DoctorStatus = 'ON_TIME' | 'DELAYED' | 'UNAVAILABLE';
export type ConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING';

export interface LiveQueueState {
  appointmentId: string;
  myTokenNumber: number;
  currentlyServing: number;
  tokensAhead: number;
  estimatedArrivalTime: string;
  averageMinutesPerPatient: number;
  doctorStatus: DoctorStatus;
  delayMinutes: number | null;
  rescheduledTime: string | null;
  lastUpdated: Date;
}

interface QueueStoreState {
  queueState: LiveQueueState | null;
  connectionStatus: ConnectionStatus;
}

interface QueueActions {
  setQueueState: (state: LiveQueueState) => void;
  updateQueueState: (partial: Partial<LiveQueueState>) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  clearQueue: () => void;
}

export type QueueStore = QueueStoreState & QueueActions;

export const useQueueStore = create<QueueStore>((set) => ({
  // State
  queueState: null,
  connectionStatus: 'DISCONNECTED',

  // Actions
  setQueueState: (state) => set({ queueState: state }),
  updateQueueState: (partial) =>
    set((store) => ({
      queueState: store.queueState ? { ...store.queueState, ...partial } : null,
    })),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  clearQueue: () => set({ queueState: null, connectionStatus: 'DISCONNECTED' }),
}));
