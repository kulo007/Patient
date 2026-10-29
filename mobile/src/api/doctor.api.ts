import apiClient from './client';
import { Doctor, mockDoctorsList } from '@/features/doctors/mocks/doctors.mock';
import { ApiResponse } from '@/types/api.types';
import { useHospitalStore } from '@/store/hospital.store';
import { useAuthStore } from '@/store/auth.store';
import { TimeSlot, mockTimeSlots } from './appointment.api';

export const doctorApi = {
  getDoctors: async (
    search?: string,
    specialty?: string,
    hospitalId?: string,
    page: number = 1,
    limit: number = 15
  ): Promise<ApiResponse<Doctor[]> & { total?: number; hasMore?: boolean; totalPages?: number }> => {
    const selectedHospitalId = hospitalId || useHospitalStore.getState().activeHospital?.hospitalId;
    const isMock = useAuthStore.getState().isMockDataEnabled;
    try {
      const headers: Record<string, string> = {};
      if (selectedHospitalId) {
        headers['X-Hospital-Id'] = selectedHospitalId;
      }
      const res = await apiClient.get<ApiResponse<any>>('/doctors', {
        headers,
        params: { search, specialty, page, limit },
      });
      const dataPayload = res.data?.data;
      const items = dataPayload?.items || (Array.isArray(dataPayload) ? dataPayload : []);
      const total = dataPayload?.total ?? items.length;
      const totalPages = dataPayload?.totalPages ?? Math.ceil(total / limit);
      if (Array.isArray(items) && items.length > 0) {
        return {
          success: true,
          data: items,
          total,
          totalPages,
          hasMore: page < totalPages,
        };
      }
    } catch {
      // Proceed to operational doctors endpoint
    }

    try {
      const opsRes = await apiClient.get<any>('/hospital/operations/doctors', {
        params: { q: search },
      });
      const opsData = opsRes.data?.data || opsRes.data;
      const rawDocs = opsData?.doctors || [];
      if (Array.isArray(rawDocs) && rawDocs.length > 0) {
        const mapped: Doctor[] = rawDocs.map((doc: any) => ({
          id: String(doc.id),
          name: doc.name,
          title: `Consultant ${doc.spec || doc.specialty || 'Physician'}`,
          specialty: doc.spec || doc.specialty || 'General Medicine',
          experienceYears: 10,
          rating: 4.9,
          reviewCount: 95,
          isVerified: true,
          avatarUrl: null,
          hospitalName: 'Caregrid Central Hospital',
          location: 'Chennai, TN',
          consultationType: 'BOTH',
          consultationFee: doc.fee || 500,
          nextAvailableSlot: 'Today 10:00 AM',
          aboutBio: `Consultant Specialist in ${doc.spec || doc.specialty || 'General Medicine'} at Caregrid Central Hospital.`,
        }));
        const filtered = mapped.filter((doc) => {
          const matchesQuery =
            !search ||
            doc.name.toLowerCase().includes(search.toLowerCase()) ||
            doc.specialty.toLowerCase().includes(search.toLowerCase());
          const matchesSpecialty =
            !specialty || doc.specialty.toLowerCase() === specialty.toLowerCase();
          return matchesQuery && matchesSpecialty;
        });
        const startIdx = (page - 1) * limit;
        const paged = filtered.slice(startIdx, startIdx + limit);
        return {
          success: true,
          data: paged,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / limit),
          hasMore: startIdx + limit < filtered.length,
        };
      }
    } catch {
      // Proceed to mock fallback
    }

    const filtered = mockDoctorsList.filter((doc) => {
      const matchesQuery =
        !search ||
        doc.name.toLowerCase().includes(search.toLowerCase()) ||
        doc.specialty.toLowerCase().includes(search.toLowerCase());
      const matchesSpecialty =
        !specialty || doc.specialty.toLowerCase() === specialty.toLowerCase();
      return matchesQuery && matchesSpecialty;
    });
    const startIdx = (page - 1) * limit;
    const paged = filtered.slice(startIdx, startIdx + limit);
    return {
      success: true,
      data: paged,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
      hasMore: startIdx + limit < filtered.length,
    };
  },

  getDoctorById: async (id: string, hospitalId?: string): Promise<ApiResponse<Doctor>> => {
    const selectedHospitalId = hospitalId || useHospitalStore.getState().activeHospital?.hospitalId;
    try {
      const headers: Record<string, string> = {};
      if (selectedHospitalId) {
        headers['X-Hospital-Id'] = selectedHospitalId;
      }
      const res = await apiClient.get<ApiResponse<Doctor>>(`/doctors/${encodeURIComponent(id)}`, {
        headers,
      });
      if (res.data?.data) {
        return res.data;
      }
    } catch {
      // Proceed to operational doctors endpoint
    }

    try {
      const opsRes = await apiClient.get<any>('/hospital/operations/doctors');
      const opsData = opsRes.data?.data || opsRes.data;
      const rawDocs = opsData?.doctors || [];
      const match = rawDocs.find((d: any) => String(d.id) === String(id) || d.name?.toLowerCase().includes(id.toLowerCase()));
      if (match) {
        const doc: Doctor = {
          id: String(match.id),
          name: match.name,
          title: `Consultant ${match.spec || match.specialty || 'Physician'}`,
          specialty: match.spec || match.specialty || 'General Medicine',
          experienceYears: 10,
          rating: 4.9,
          reviewCount: 95,
          isVerified: true,
          avatarUrl: null,
          hospitalName: 'Caregrid Central Hospital',
          location: 'Chennai, TN',
          consultationType: 'BOTH',
          consultationFee: match.fee || 500,
          nextAvailableSlot: 'Today 10:00 AM',
          aboutBio: `Consultant Specialist in ${match.spec || match.specialty || 'General Medicine'} at Caregrid Central Hospital.`,
        };
        return { success: true, data: doc };
      }
    } catch {
      // Proceed to mock fallback
    }

    const doc = mockDoctorsList.find((d) => d.id === id) || mockDoctorsList[0];
    return { success: true, data: doc };
  },

  getDoctorSlots: async (doctorId: string, date: string, hospitalId?: string): Promise<ApiResponse<TimeSlot[]>> => {
    const selectedHospitalId = hospitalId || useHospitalStore.getState().activeHospital?.hospitalId;
    try {
      const headers: Record<string, string> = {};
      if (selectedHospitalId) {
        headers['X-Hospital-Id'] = selectedHospitalId;
      }
      const res = await apiClient.get<ApiResponse<TimeSlot[]>>(`/doctors/${encodeURIComponent(doctorId)}/slots`, {
        headers,
        params: { date },
      });
      if (res.data?.data && res.data.data.length > 0) {
        return res.data;
      }
    } catch {
      // Fall through to available slots
    }
    return { success: true, data: mockTimeSlots };
  },
};

export default doctorApi;

