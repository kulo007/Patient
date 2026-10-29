import apiClient from './client';
import { ApiResponse } from '@/types/api.types';
import { useHospitalStore } from '@/store/hospital.store';

export interface CatalogItem {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  basePrice?: number | null;
  status?: string;
}

export interface CatalogDirectoryPage<T = CatalogItem> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const catalogApi = {
  async getSpecialties(search?: string, page = 1, limit = 100): Promise<ApiResponse<CatalogDirectoryPage>> {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    const response = await apiClient.get<ApiResponse<CatalogDirectoryPage>>('/catalog/specialties', {
      headers: hospitalId ? { 'X-Hospital-Id': hospitalId } : undefined,
      params: { search, page, limit, sortOrder: 'asc' },
    });
    return response.data;
  },

  async getDepartments(search?: string, page = 1, limit = 100): Promise<ApiResponse<CatalogDirectoryPage>> {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    const response = await apiClient.get<ApiResponse<CatalogDirectoryPage>>('/catalog/departments', {
      headers: hospitalId ? { 'X-Hospital-Id': hospitalId } : undefined,
      params: { search, page, limit, sortOrder: 'asc' },
    });
    return response.data;
  },

  async getServices(search?: string, page = 1, limit = 100): Promise<ApiResponse<CatalogDirectoryPage>> {
    const hospitalId = useHospitalStore.getState().activeHospital?.hospitalId;
    const response = await apiClient.get<ApiResponse<CatalogDirectoryPage>>('/catalog/services', {
      headers: hospitalId ? { 'X-Hospital-Id': hospitalId } : undefined,
      params: { search, page, limit, sortOrder: 'asc' },
    });
    return response.data;
  },
};

export default catalogApi;
