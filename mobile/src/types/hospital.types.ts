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
