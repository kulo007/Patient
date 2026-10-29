import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Auth Store
 *
 * Store Purpose:
 * Holds client-side authentication tokens and current user identity.
 * - Access token and refresh token are safely persisted via expo-secure-store (native)
 *   or localStorage (web) for seamless session restoration across restarts.
 * - Cleared cleanly on logout.
 */

// ─── Secure Storage Adapter for Zustand persist ──────────────────────────────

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

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  phoneNumber?: string;
  email?: string;
  fullName?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  provider?: 'GOOGLE' | 'MOBILE';
  isProfileComplete: boolean;
  maritalStatus?: string;
  address?: string;
  pinCode?: string;
  height?: string; // cm
  weight?: string; // kg
  allergies?: string;
  chronicConditions?: string;
  currentMedications?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;
  avatarUrl?: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  phoneNumber: string | null;
  dialCode: string;            // e.g. '+91'
  selectedCountryCode: string; // e.g. 'IN'
  isMockDataEnabled: boolean;
}

interface AuthActions {
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string | null) => void;
  setTokens: (accessToken: string, refreshToken?: string | null) => void;
  setUser: (user: AuthUser | null) => void;
  setPhoneNumber: (phone: string | null) => void;
  setDialCode: (dialCode: string, countryCode: string) => void;
  setAuthenticated: (authenticated: boolean) => void;
  setMockDataEnabled: (enabled: boolean) => void;
  logout: () => void;
}

export type AuthStore = AuthState & AuthActions;

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // State
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      phoneNumber: null,
      dialCode: '+91',
      selectedCountryCode: 'IN',
      isMockDataEnabled: false,

      // Actions
      setAccessToken: (token) => set({ accessToken: token, isAuthenticated: true }),
      setRefreshToken: (token) => set({ refreshToken: token }),
      setTokens: (accessToken, refreshToken) =>
        set((state) => ({
          accessToken,
          refreshToken: refreshToken !== undefined ? refreshToken : state.refreshToken,
          isAuthenticated: true,
        })),
      setUser: (user) => set({ user }),
      setPhoneNumber: (phone) => set({ phoneNumber: phone }),
      setDialCode: (dialCode, selectedCountryCode) => set({ dialCode, selectedCountryCode }),
      setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
      setMockDataEnabled: (enabled) => set({ isMockDataEnabled: enabled }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
          phoneNumber: null,
          dialCode: '+91',
          selectedCountryCode: 'IN',
          isMockDataEnabled: false,
        }),
    }),
    {
      name: 'auth-user-storage', // SecureStore key
      storage: secureStorage,
      // Persist user profile, access token, and refresh token for session restoration
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        dialCode: state.dialCode,
        selectedCountryCode: state.selectedCountryCode,
        isMockDataEnabled: state.isMockDataEnabled,
      }),
    }
  )
);
