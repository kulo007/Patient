import { create } from 'zustand';
import { PatientProfile } from '@/types/patient.types';

/**
 * Patient Store
 *
 * Store Purpose:
 * Holds the authenticated patient's active core profile metadata.
 * - Used across top app bar, digital boarding passes, and family account switcher.
 * - Updated when user edits profile details.
 * - Reset on logout.
 */

interface PatientState {
  profile: PatientProfile | null;
}

interface PatientActions {
  setProfile: (profile: PatientProfile) => void;
  updateProfile: (partial: Partial<PatientProfile>) => void;
  clearProfile: () => void;
}

export type PatientStore = PatientState & PatientActions;

export const usePatientStore = create<PatientStore>((set) => ({
  // State
  profile: null,

  // Actions
  setProfile: (profile) => set({ profile }),
  updateProfile: (partial) =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, ...partial } : null,
    })),
  clearProfile: () => set({ profile: null }),
}));
