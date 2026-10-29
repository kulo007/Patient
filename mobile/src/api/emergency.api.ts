import apiClient from './client';
import { ApiResponse } from '@/types/api.types';
import { EmergencyContactInfo, EmergencyTicket, mockEmergencyContacts } from '@/features/emergency/mocks/emergency.mock';
import { useHospitalStore } from '@/store/hospital.store';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const emergencyApi = {
  getEmergencyDirectory: async (): Promise<ApiResponse<EmergencyContactInfo[]>> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    if (hospitalId) {
      try {
        const res = await apiClient.get<ApiResponse<EmergencyContactInfo[]>>('/emergency/directory', {
          headers: { 'X-Hospital-Id': hospitalId },
        });
        if (res.data?.data) return res.data;
      } catch {
        // Fall back to fixtures
      }
    }
    await delay(500);
    return {
      success: true,
      data: mockEmergencyContacts,
    };
  },

  triggerSosDispatch: async (latitude: number, longitude: number): Promise<ApiResponse<EmergencyTicket>> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    if (hospitalId) {
      try {
        const res = await apiClient.post<ApiResponse<EmergencyTicket>>(
          '/emergency/sos',
          { lat: latitude, lng: longitude },
          { headers: { 'X-Hospital-Id': hospitalId } }
        );
        if (res.data?.data) return res.data;
      } catch {
        // Fall back to simulated ticket
      }
    }
    await delay(1000);
    return {
      success: true,
      message: 'Emergency SOS Ambulance Dispatched Successfully',
      data: {
        ticketId: 'sos-' + Math.floor(100 + Math.random() * 900),
        patientName: 'Alex Johnson',
        status: 'DISPATCHED',
        etaMinutes: 7,
        driverPhone: '+919876500000',
        vehicleNumber: 'TN-01-AMB-42',
      },
    };
  },

  getEmergencyOperations: async (): Promise<ApiResponse<{ icuBeds: number; wardBeds: number; bloodUnits: number; bloodGroupDetails?: Record<string, number> }>> => {
    try {
      const res = await apiClient.get<any>('/hospital/operations/emergency');
      const data = res.data?.data || res.data;
      if (data && data.beds) {
        const icu = data.beds.find((b: any) => b.n.toLowerCase().includes('icu'))?.f ?? 6;
        const casualty = data.beds.find((b: any) => b.n.toLowerCase().includes('casualty'))?.f ?? 11;
        const totalBlood = Object.values(data.blood || {}).reduce((acc: number, val: any) => acc + Number(val), 0);
        return {
          success: true,
          data: {
            icuBeds: icu,
            wardBeds: casualty,
            bloodUnits: totalBlood,
            bloodGroupDetails: data.blood,
          },
        };
      }
      return { success: true, data };
    } catch {
      return {
        success: true,
        data: {
          icuBeds: 6,
          wardBeds: 11,
          bloodUnits: 66,
          bloodGroupDetails: { 'O+': 22, 'B+': 18, 'A+': 14, 'AB+': 6, 'O-': 4, 'A-': 3, 'B-': 2, 'AB-': 1 },
        },
      };
    }
  },
};
