/**
 * Hospital Administration & Compliance Domain Service
 * 
 * Provides typed methods for hospital profile, staff directory, roles, and audit logs.
 */

import { ApiClient } from '@/src/lib/api-client';
import { HospitalProfile, StaffRoleItem, AuditLogItem } from '@/src/types/hospital';

export interface AuditLogsResponse {
  logs: AuditLogItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StaffListResponse {
  staff: StaffRoleItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class AdminService {
  /**
   * Fetch hospital profile
   */
  public static async getProfile(signal?: AbortSignal): Promise<HospitalProfile> {
    return ApiClient.get<HospitalProfile>('/hospital/profile', undefined, { signal });
  }

  /**
   * Update hospital profile details
   */
  public static async updateProfile(dto: Partial<HospitalProfile>): Promise<HospitalProfile> {
    return ApiClient.patch<HospitalProfile>('/hospital/profile', dto);
  }

  /**
   * List staff directory
   */
  public static async listStaff(
    search?: string,
    page: number = 1,
    limit: number = 20,
    signal?: AbortSignal,
  ): Promise<StaffListResponse> {
    return ApiClient.get<StaffListResponse>(
      '/hospital/staff',
      { search, page, limit },
      { signal },
    );
  }

  /**
   * List hospital roles
   */
  public static async listRoles(signal?: AbortSignal): Promise<{ roles: StaffRoleItem[] }> {
    return ApiClient.get<{ roles: StaffRoleItem[] }>('/hospital/roles', undefined, { signal });
  }

  /**
   * List audit compliance logs with server-side pagination and filters
   */
  public static async listAuditLogs(
    params?: {
      search?: string;
      action?: string;
      page?: number;
      limit?: number;
    },
    signal?: AbortSignal,
  ): Promise<AuditLogsResponse> {
    return ApiClient.get<AuditLogsResponse>(
      '/hospital/audit-logs',
      params,
      { signal },
    );
  }
}
