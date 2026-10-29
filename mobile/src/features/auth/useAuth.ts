import { useState } from 'react';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { GoogleAuthPayload, UpdateProfilePayload } from '@/types/auth.types';

export const useAuth = () => {
  const {
    phoneNumber,
    setPhoneNumber,
    setUser,
    setAccessToken,
    setAuthenticated,
    setMockDataEnabled,
    logout,
  } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestOtp = async (phone: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.requestOtp({ phoneNumber: phone });
      setPhoneNumber(phone);
      return response.data;
    } catch (err: any) {
      const msg = err.message || 'Failed to send OTP';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (code: string) => {
    if (!phoneNumber) {
      setError('Phone number missing');
      throw new Error('Phone number missing');
    }
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.verifyOtp({ phoneNumber, code });
      const { accessToken, refreshToken, user, isNewUser } = response.data;
      if (useAuthStore.getState().setTokens) {
        useAuthStore.getState().setTokens(accessToken, refreshToken);
      } else {
        setAccessToken(accessToken);
      }
      setUser(user);
      setAuthenticated(true);
      if (isNewUser) {
        setMockDataEnabled(false);
      }
      return { isNewUser, user };
    } catch (err: any) {
      const msg = err.message || 'Verification failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (payload: GoogleAuthPayload = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.googleAuth(payload);
      const { accessToken, refreshToken, user, isNewUser } = response.data;
      if (useAuthStore.getState().setTokens) {
        useAuthStore.getState().setTokens(accessToken, refreshToken);
      } else {
        setAccessToken(accessToken);
      }
      setUser(user);
      setAuthenticated(true);
      if (isNewUser) {
        setMockDataEnabled(false);
      }
      return { isNewUser, user };
    } catch (err: any) {
      const msg = err.message || 'Google authentication failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: UpdateProfilePayload) => {
    setIsLoading(true);
    setError(null);
    try {
      await authApi.updateProfile(profileData);
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        setUser({
          ...currentUser,
          ...profileData,
          isProfileComplete: true,
        });
      }
    } catch (err: any) {
      const msg = err.message || 'Profile update failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    phoneNumber,
    isLoading,
    error,
    requestOtp,
    verifyOtp,
    loginWithGoogle,
    updateProfile,
    logout,
  };
};

