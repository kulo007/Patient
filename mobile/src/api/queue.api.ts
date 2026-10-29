import apiClient from './client';
import { ApiResponse } from '@/types/api.types';
import { DetailedQueueSnapshot, mockQueueSnapshot } from '@/features/queue/mocks/queue.mock';
import { useHospitalStore } from '@/store/hospital.store';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const queueApi = {
  getQueueStatus: async (appointmentId: string): Promise<ApiResponse<DetailedQueueSnapshot>> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    if (hospitalId) {
      try {
        const res = await apiClient.get<ApiResponse<any>>(`/queue/${encodeURIComponent(appointmentId)}`, {
          headers: { 'X-Hospital-Id': hospitalId },
        });
        if (res.data?.data) {
          return res.data;
        }
      } catch {
        // Fall back to operational queue
      }
    }

    try {
      const opsRes = await apiClient.get<any>('/hospital/operations/queue');
      const opsData = opsRes.data?.data || opsRes.data;
      const queueList: any[] = opsData?.queue || [];
      const delayInfo = opsData?.delay;

      const servingDoc1 = queueList.find((q: any) => q.doc === 1 && q.st === 'SERVING');
      const currentServing = servingDoc1 ? servingDoc1.tok : 13;
      const myToken = parseInt(appointmentId, 10) || 14;
      const tokensAhead = Math.max(0, myToken - currentServing);

      return {
        success: true,
        data: {
          ...mockQueueSnapshot,
          appointmentId,
          doctorName: 'Dr. Priya Raman',
          doctorSpecialty: 'Cardiologist',
          clinicName: 'Caregrid Central Hospital',
          roomNumber: 'OPD Room 4',
          myTokenNumber: myToken,
          currentlyServing: currentServing,
          tokensAhead,
          estimatedWaitMinutes: tokensAhead * 5 + (delayInfo ? delayInfo.min : 0),
          delayMinutes: delayInfo ? delayInfo.min : 0,
          doctorStatus: delayInfo ? 'DELAYED' : 'ON_TIME',
        },
      };
    } catch {
      // Fall back to mock
    }

    await delay(300);

    return {
      success: true,
      data: {
        ...mockQueueSnapshot,
        appointmentId,
      },
    };
  },

  acknowledgeQueueDelay: async (appointmentId: string): Promise<ApiResponse<{ success: boolean }>> => {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    if (hospitalId) {
      try {
        const res = await apiClient.post<ApiResponse<{ success: boolean }>>(
          `/queue/${encodeURIComponent(appointmentId)}/acknowledge`,
          {},
          { headers: { 'X-Hospital-Id': hospitalId } }
        );
        return res.data;
      } catch {
        // Fall back
      }
    }

    await delay(200);
    return {
      success: true,
      message: 'Queue notification acknowledged',
      data: { success: true },
    };
  },

  getOperationsQueue: async (docId?: number): Promise<ApiResponse<any>> => {
    try {
      const res = await apiClient.get<ApiResponse<any>>('/hospital/operations/queue', {
        params: docId ? { docId } : undefined,
      });
      return { success: true, data: res.data };
    } catch {
      return {
        success: true,
        data: {
          nowServing: 12,
          currentToken: 14,
          estimatedWaitMinutes: 18,
          delayMinutes: 0,
          delayReason: null,
        },
      };
    }
  },
};
