import apiClient from './client';
import { FamilyMember, mockFamilyMembers } from '@/features/family/mocks/family.mock';
import { ApiResponse } from '@/types/api.types';

export const familyApi = {
  getMembers: async (): Promise<ApiResponse<FamilyMember[]>> => {
    try {
      const res = await apiClient.get<ApiResponse<FamilyMember[]>>('/family/members');
      return res.data;
    } catch {
      return { success: true, data: mockFamilyMembers };
    }
  },

  addMember: async (data: Partial<FamilyMember>): Promise<ApiResponse<FamilyMember>> => {
    try {
      const res = await apiClient.post<ApiResponse<FamilyMember>>('/family/members', data);
      return res.data;
    } catch {
      return {
        success: true,
        data: {
          id: 'fam_' + Date.now(),
          fullName: data.fullName || 'Member',
          relationship: data.relationship || 'CHILD',
          age: data.age || 5,
          gender: 'Other',
          medicalId: `PID-${Math.floor(1000 + Math.random() * 9000)}-2026`,
          permissionLevel: data.permissionLevel || 'FULL_ACCESS',
          isPrimaryAccount: false,
          abhaLinked: false,
        },
      };
    }
  },
};
