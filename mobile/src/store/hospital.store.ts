import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { PatientHospitalMembership, ActiveHospital, hospitalApi } from '@/api/hospital.api';

const secureStorage = createJSONStorage(() => ({
  getItem: async (name: string) => {
    if (Platform.OS === 'web') {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null;
    }
    return SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string) => {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') localStorage.setItem(name, value);
      return;
    }
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string) => {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(name);
      return;
    }
    await SecureStore.deleteItemAsync(name);
  },
}));

export interface HospitalContext {
  hospitalId: string;
  hospitalName: string;
  membershipId?: string;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
}

interface HospitalState {
  activeHospital: HospitalContext | null;
  memberships: PatientHospitalMembership[];
  isLoadingMemberships: boolean;
  membershipError: string | null;
}

interface HospitalActions {
  setActiveHospital: (hospital: HospitalContext | null) => void;
  setMemberships: (memberships: PatientHospitalMembership[]) => void;
  loadMemberships: () => Promise<PatientHospitalMembership[]>;
  selectHospitalById: (hospitalId: string) => void;
  clearHospitalContext: () => void;
}

export type HospitalStore = HospitalState & HospitalActions;

export const DEFAULT_HOSPITAL_CONTEXT: HospitalContext = {
  hospitalId: 'hosp_apollo_01',
  hospitalName: 'Apollo Hospital Chennai',
  membershipId: 'pmem_dev_01',
  status: 'ACTIVE',
};

export const useHospitalStore = create<HospitalStore>()(
  persist(
    (set, get) => ({
      activeHospital: DEFAULT_HOSPITAL_CONTEXT,
      memberships: [],
      isLoadingMemberships: false,
      membershipError: null,

      setActiveHospital: (hospital) => set({ activeHospital: hospital }),

      setMemberships: (memberships) => {
        set({ memberships });
        const currentActive = get().activeHospital;
        const activeMembership = memberships.find((m) => m.status === 'ACTIVE');

        if (!currentActive && activeMembership) {
          set({
            activeHospital: {
              hospitalId: activeMembership.hospitalId,
              hospitalName: activeMembership.hospital?.name || 'Hospital',
              membershipId: activeMembership.id,
              status: 'ACTIVE',
            },
          });
        } else if (currentActive) {
          const updated = memberships.find((m) => m.hospitalId === currentActive.hospitalId);
          if (updated) {
            set({
              activeHospital: {
                hospitalId: updated.hospitalId,
                hospitalName: updated.hospital?.name || currentActive.hospitalName,
                membershipId: updated.id,
                status: updated.status,
              },
            });
          }
        }
      },

      loadMemberships: async () => {
        set({ isLoadingMemberships: true, membershipError: null });
        try {
          const res = await hospitalApi.getMyMemberships();
          const items = res.data || [];
          get().setMemberships(items);
          set({ isLoadingMemberships: false });
          return items;
        } catch (err: any) {
          set({
            isLoadingMemberships: false,
            membershipError: err.message || 'Failed to load hospital memberships',
          });
          return [];
        }
      },

      selectHospitalById: (hospitalId: string) => {
        const found = get().memberships.find((m) => m.hospitalId === hospitalId);
        if (found) {
          set({
            activeHospital: {
              hospitalId: found.hospitalId,
              hospitalName: found.hospital.name,
              membershipId: found.id,
              status: found.status,
            },
          });
        }
      },

      clearHospitalContext: () =>
        set({
          activeHospital: null,
          memberships: [],
          isLoadingMemberships: false,
          membershipError: null,
        }),
    }),
    {
      name: 'hospital-context-storage',
      storage: secureStorage,
      partialize: (state) => ({
        activeHospital: state.activeHospital,
      }),
    }
  )
);

import { setHospitalIdProvider } from '@/api/client';
setHospitalIdProvider(() => useHospitalStore.getState().activeHospital?.hospitalId);

export default useHospitalStore;
