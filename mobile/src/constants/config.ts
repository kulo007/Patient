/**
 * Application Configuration Constants
 *
 * NOTE: Expo bundles EXPO_PUBLIC_* variables at build time.
 * Sensitive secrets must NEVER appear in mobile client code.
 * All server-side secrets belong in backend .env.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getHostAddress = (): string => {
  const hostUri = Constants.expoConfig?.hostUri || (Constants as any).manifest2?.extra?.expoGo?.debuggerHost || '';
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return ip;
    }
  }
  return '10.0.1.247';
};

const getApiBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const env = process.env.EXPO_PUBLIC_ENV || (__DEV__ ? 'development' : 'production');
  if (env === 'production') {
    return 'https://api.easymedic.in/v1';
  }
  if (env === 'staging') {
    return 'https://staging-api.easymedic.in/v1';
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:3000/v1';
  }
  const host = getHostAddress();
  return `http://${host}:3000/v1`;
};

const getWsBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_WS_URL) {
    return process.env.EXPO_PUBLIC_WS_URL;
  }
  const env = process.env.EXPO_PUBLIC_ENV || (__DEV__ ? 'development' : 'production');
  if (env === 'production') {
    return 'wss://api.easymedic.in';
  }
  if (env === 'staging') {
    return 'wss://staging-api.easymedic.in';
  }
  if (Platform.OS === 'web') {
    return 'ws://localhost:3000';
  }
  const host = getHostAddress();
  return `ws://${host}:3000`;
};

export const Config = {
  ENV: process.env.EXPO_PUBLIC_ENV || (__DEV__ ? 'development' : 'production'),
  API_BASE_URL: getApiBaseUrl(),
  WS_BASE_URL: getWsBaseUrl(),
  APP_VERSION: '1.0.0',
  REQUEST_TIMEOUT_MS: 15_000,
  OTP_LENGTH: 6,
  OTP_RESEND_SECONDS: 60,
} as const;

