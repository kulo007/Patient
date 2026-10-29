/**
 * Clinical Catalog Domain Service
 * 
 * Provides typed methods for departments, specialties, and service tariffs.
 */

import { ApiClient } from '@/src/lib/api-client';
import { DepartmentItem, SpecialtyItem, TariffItem } from '@/src/types/hospital';

export interface CatalogListResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class CatalogService {
  /**
   * List departments with optional search and pagination
   */
  public static async listDepartments(
    search?: string,
    page: number = 1,
    limit: number = 20,
    signal?: AbortSignal,
  ): Promise<CatalogListResponse<DepartmentItem>> {
    return ApiClient.get<CatalogListResponse<DepartmentItem>>(
      '/hospital/departments',
      { search, page, limit },
      { signal },
    );
  }

  /**
   * Create department
   */
  public static async createDepartment(data: { name: string; code?: string; description?: string }) {
    return ApiClient.post('/hospital/departments', data);
  }

  /**
   * List specialties with search and status filter
   */
  public static async listSpecialties(
    search?: string,
    status?: string,
    page: number = 1,
    limit: number = 20,
    signal?: AbortSignal,
  ): Promise<CatalogListResponse<SpecialtyItem>> {
    return ApiClient.get<CatalogListResponse<SpecialtyItem>>(
      '/hospital/specialties',
      { search, status, page, limit },
      { signal },
    );
  }

  /**
   * Create specialty
   */
  public static async createSpecialty(data: { name: string; code?: string; description?: string }) {
    return ApiClient.post('/hospital/specialties', data);
  }

  /**
   * List services and tariffs
   */
  public static async listServices(
    search?: string,
    page: number = 1,
    limit: number = 20,
    signal?: AbortSignal,
  ): Promise<CatalogListResponse<TariffItem>> {
    return ApiClient.get<CatalogListResponse<TariffItem>>(
      '/hospital/services',
      { search, page, limit },
      { signal },
    );
  }

  /**
   * Create service tariff
   */
  public static async createService(data: {
    name: string;
    code?: string;
    consultationMode?: 'IN_PERSON' | 'VIDEO' | 'BOTH';
    durationMinutes?: number;
    price: number;
    departmentId?: string;
  }) {
    return ApiClient.post('/hospital/services', data);
  }
}
