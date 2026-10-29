import { create } from 'zustand';
import { Language } from '@/types/patient.types';

/**
 * UI Store
 *
 * Store Purpose:
 * Holds global client-side presentation preferences & global UI overlays.
 * - App language preference (e.g. English, Tamil).
 * - Global toast notification queue.
 * - Global loading screen overlay state.
 * - Onboarding flow completion flag.
 */

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  durationMs?: number;
}

interface UIState {
  language: Language;
  activeBottomSheet: string | null;
  isFullScreenLoading: boolean;
  fullScreenLoadingMessage: string | null;
  toastQueue: Toast[];
  hasCompletedOnboarding: boolean;
}

interface UIActions {
  setLanguage: (lang: Language) => void;
  openBottomSheet: (id: string) => void;
  closeBottomSheet: () => void;
  setFullScreenLoading: (loading: boolean, message?: string) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  showToast: (message: string, type?: Toast['type'], durationMs?: number) => void;
  dismissToast: (id: string) => void;
  setOnboardingComplete: () => void;
}

export type UIStore = UIState & UIActions;

export const useUIStore = create<UIStore>((set) => ({
  // State
  language: 'en',
  activeBottomSheet: null,
  isFullScreenLoading: false,
  fullScreenLoadingMessage: null,
  toastQueue: [],
  hasCompletedOnboarding: false,

  // Actions
  setLanguage: (lang) => set({ language: lang }),
  openBottomSheet: (id) => set({ activeBottomSheet: id }),
  closeBottomSheet: () => set({ activeBottomSheet: null }),
  setFullScreenLoading: (loading, message) =>
    set({
      isFullScreenLoading: loading,
      fullScreenLoadingMessage: message ?? null,
    }),
  addToast: (toast) =>
    set((state) => ({
      toastQueue: [...state.toastQueue, { ...toast, id: Date.now().toString() }],
    })),
  showToast: (message, type = 'info', durationMs) =>
    set((state) => ({
      toastQueue: [...state.toastQueue, { id: Date.now().toString(), message, type, durationMs }],
    })),
  dismissToast: (id) =>
    set((state) => ({
      toastQueue: state.toastQueue.filter((t) => t.id !== id),
    })),
  setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),
}));
