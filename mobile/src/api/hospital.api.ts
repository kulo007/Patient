import apiClient from './client';
import { ApiResponse } from '@/types/api.types';

export interface ActiveHospital {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  contactPhone: string;
  isAvailable24x7: boolean;
}

export interface PatientHospitalMembership {
  id: string;
  hospitalId: string;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED';
  joinedAt: string | null;
  hospital: {
    name: string;
    status: 'ACTIVE' | 'SUSPENDED';
  };
}

export const hospitalApi = {
  /**
   * List active hospitals available on the platform (public directory)
   */
  async listActive(): Promise<ApiResponse<ActiveHospital[]>> {
    const res = await apiClient.get<ApiResponse<ActiveHospital[]>>('/hospitals');
    return res.data;
  },

  /**
   * Request patient association/membership with a hospital
   */
  async requestMembership(hospitalId: string): Promise<ApiResponse<PatientHospitalMembership>> {
    const res = await apiClient.post<ApiResponse<PatientHospitalMembership>>(`/hospitals/${encodeURIComponent(hospitalId)}/membership-requests`);
    return res.data;
  },

  /**
   * Get the current patient's hospital memberships
   */
  async getMyMemberships(): Promise<ApiResponse<PatientHospitalMembership[]>> {
    const res = await apiClient.get<ApiResponse<PatientHospitalMembership[]>>('/hospitals/me/memberships');
    return res.data;
  },
};

export default hospitalApi;
