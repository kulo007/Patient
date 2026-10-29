import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// In-memory fallback for environments where native modules are not linked or null
const memoryStore = new Map<string, string>();

/**
 * Robust AppStorage utility that works safely across:
 * - Expo Go / Dev Client (using expo-secure-store which is pre-compiled)
 * - Web (using localStorage)
 * - Memory fallback (avoiding crashes if native module is null)
 */
export const AppStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
      }
      const val = await SecureStore.getItemAsync(key);
      if (val !== null) return val;
      return memoryStore.get(key) ?? null;
    } catch {
      return memoryStore.get(key) ?? null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      memoryStore.set(key, value);
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch {
      // In-memory fallback preserved
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      memoryStore.delete(key);
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch {
      // In-memory fallback preserved
    }
  },
};

export default AppStorage;
