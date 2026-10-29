import apiClient from './client';
import { ApiResponse } from '@/types/api.types';

export interface HospitalSpecialty {
  id: string;
  name: string;
  code: string | null;
}

export interface SpecialtyDirectoryPage {
  items: HospitalSpecialty[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Returns active specialties only after the API verifies the signed-in
 * patient's membership for hospitalId. The ID is a context selector, not proof
 * of access. There is intentionally no fixture fallback.
 */
export const specialtyApi = {
  async list(hospitalId: string, options: { search?: string; page?: number; limit?: number } = {}): Promise<ApiResponse<SpecialtyDirectoryPage>> {
    if (!hospitalId?.trim()) throw new Error('Select an active hospital before loading specialties.');
    const response = await apiClient.get<ApiResponse<SpecialtyDirectoryPage>>('/catalog/specialties', {
      headers: { 'X-Hospital-Id': hospitalId.trim() },
      params: { search: options.search, page: options.page ?? 1, limit: options.limit ?? 100, sortOrder: 'asc' },
    });
    return response.data;
  },
};
