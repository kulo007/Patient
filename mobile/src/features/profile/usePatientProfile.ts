import { useState } from 'react';
import { patientApi, UpdatePatientProfileDTO } from '@/api/patient.api';
import { usePatientStore } from '@/store/patient.store';

export const usePatientProfile = () => {
  const { profile, setProfile, updateProfile: updateStoreProfile } = usePatientStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await patientApi.getProfile();
      setProfile(response.data);
      return response.data;
    } catch (err: any) {
      const msg = err.message || 'Failed to fetch patient profile';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = async (payload: UpdatePatientProfileDTO) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await patientApi.updateProfile(payload);
      setProfile(response.data);
      setSuccessMessage('Profile details saved successfully!');
      return response.data;
    } catch (err: any) {
      const msg = err.message || 'Failed to update profile';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    profile,
    isLoading,
    error,
    successMessage,
    fetchProfile,
    saveProfile,
  };
};
