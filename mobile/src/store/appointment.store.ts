import { create } from 'zustand';
import { ActiveAppointment, PendingBookingDraft } from '@/types/appointment.types';

/**
 * Appointment Store
 *
 * Store Purpose:
 * Holds the currently active upcoming appointment (driving the Home Dashboard token banner)
 * and transient multi-step booking draft state across navigation screens.
 * - NOT a replica of all past appointment history.
 * - Temporary draft is cleared once booking confirmation succeeds.
 */

interface AppointmentState {
  activeAppointment: ActiveAppointment | null;
  pendingBooking: PendingBookingDraft | null;
}

interface AppointmentActions {
  setActiveAppointment: (appointment: ActiveAppointment) => void;
  clearActiveAppointment: () => void;
  setPendingBooking: (draft: PendingBookingDraft) => void;
  clearPendingBooking: () => void;
}

export type AppointmentStore = AppointmentState & AppointmentActions;

export const useAppointmentStore = create<AppointmentStore>((set) => ({
  // State
  activeAppointment: null,
  pendingBooking: null,

  // Actions
  setActiveAppointment: (appointment) => set({ activeAppointment: appointment }),
  clearActiveAppointment: () => set({ activeAppointment: null }),
  setPendingBooking: (draft) => set({ pendingBooking: draft }),
  clearPendingBooking: () => set({ pendingBooking: null }),
}));
