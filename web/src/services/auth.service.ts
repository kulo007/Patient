/**
 * Authentication Domain Service
 * 
 * Safely handles mobile phone number + OTP verification flow,
 * token persistence, token refresh, and logout against /v1/auth/*.
 */

import { ApiClient } from '@/src/lib/api-client';

export interface RequestOtpResponse {
  message: string;
  expiresInSeconds: number;
}

export interface AuthUser {
  id: string;
  phoneNumber: string;
  fullName: string;
  isProfileComplete: boolean;
}

export interface VerifyOtpResponse {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: AuthUser;
}

export class AuthService {
  /**
   * Request OTP code for a phone number
   */
  public static async requestOtp(phoneNumber: string): Promise<RequestOtpResponse> {
    return ApiClient.post<RequestOtpResponse>('/auth/otp/request', { phoneNumber });
  }

  /**
   * Verify received OTP code and establish authenticated session
   */
  public static async verifyOtp(phoneNumber: string, code: string): Promise<VerifyOtpResponse> {
    const data = await ApiClient.post<VerifyOtpResponse>('/auth/otp/verify', { phoneNumber, code });
    if (data.accessToken) {
      ApiClient.setToken(data.accessToken);
      if (typeof window !== 'undefined') {
        localStorage.setItem('easymedic_refresh_token', data.refreshToken);
        localStorage.setItem('easymedic_auth_user', JSON.stringify(data.user));
      }
    }
    return data;
  }

  /**
   * Refresh access token using stored refresh token
   */
  public static async refresh(): Promise<VerifyOtpResponse | null> {
    if (typeof window === 'undefined') return null;
    const refreshToken = localStorage.getItem('easymedic_refresh_token');
    if (!refreshToken) return null;

    try {
      const data = await ApiClient.post<VerifyOtpResponse>('/auth/refresh', { refreshToken });
      if (data.accessToken) {
        ApiClient.setToken(data.accessToken);
        localStorage.setItem('easymedic_refresh_token', data.refreshToken);
        localStorage.setItem('easymedic_auth_user', JSON.stringify(data.user));
      }
      return data;
    } catch {
      this.logout();
      return null;
    }
  }

  /**
   * Terminate active authenticated session
   */
  public static async logout(): Promise<void> {
    try {
      if (ApiClient.getToken()) {
        await ApiClient.post('/auth/logout');
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      ApiClient.setToken(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('easymedic_refresh_token');
        localStorage.removeItem('easymedic_auth_user');
      }
    }
  }

  /**
   * Get currently authenticated user profile from storage
   */
  public static getCurrentUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('easymedic_auth_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
