import apiClient from './client';
import { HealthRecordItem, HealthVital, mockHealthRecords, mockHealthVitals } from '@/features/vault/mocks/vault.mock';
import { ApiResponse } from '@/types/api.types';
import { useHospitalStore } from '@/store/hospital.store';

export const healthRecordApi = {
  getRecords: async (
    page: number = 1,
    limit: number = 15
  ): Promise<ApiResponse<HealthRecordItem[]> & { total?: number; hasMore?: boolean; totalPages?: number }> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    try {
      const headers: Record<string, string> = {};
      if (hospitalId) headers['X-Hospital-Id'] = hospitalId;
      const res = await apiClient.get<ApiResponse<any>>('/health-records', {
        headers,
        params: { page, limit },
      });
      const dataPayload = res.data?.data;
      const items = dataPayload?.items || (Array.isArray(dataPayload) ? dataPayload : []);
      const total = dataPayload?.total ?? items.length;
      const totalPages = dataPayload?.totalPages ?? Math.ceil(total / limit);
      return {
        success: true,
        data: items,
        total,
        totalPages,
        hasMore: page < totalPages,
      };
    } catch {
      const startIdx = (page - 1) * limit;
      const paged = mockHealthRecords.slice(startIdx, startIdx + limit);
      return {
        success: true,
        data: paged,
        total: mockHealthRecords.length,
        totalPages: Math.ceil(mockHealthRecords.length / limit),
        hasMore: startIdx + limit < mockHealthRecords.length,
      };
    }
  },

  getVitals: async (): Promise<ApiResponse<HealthVital[]>> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    try {
      const headers: Record<string, string> = {};
      if (hospitalId) headers['X-Hospital-Id'] = hospitalId;
      const res = await apiClient.get<ApiResponse<HealthVital[]>>('/health-records/vitals', { headers });
      return res.data;
    } catch {
      return { success: true, data: mockHealthVitals };
    }
  },
};
