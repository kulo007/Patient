/**
 * Web Application Centralized Typed API Client
 * 
 * Provides unified request execution with error unwrapping, tenant header attachment,
 * JWT authentication management, request cancellation support, and JSON parsing compliant
 * with NestJS TransformInterceptor ({ success: true, data: T }) and GlobalExceptionFilter.
 */

import { ApiConfig } from '@/src/config/api.config';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp?: string;
}

export interface ApiErrorPayload {
  success: false;
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp?: string;
  path?: string;
}

export class ApiError extends Error {
  public statusCode: number;
  public details?: string | string[];

  constructor(message: string, statusCode: number, details?: string | string[]) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class ApiClient {
  private static token: string | null = null;
  private static hospitalId: string = ApiConfig.DEFAULT_HOSPITAL_ID;
  private static unauthorizedListeners: Array<() => void> = [];

  static {
    // Restore saved auth token in browser environment
    if (typeof window !== 'undefined') {
      const savedToken = localStorage.getItem('easymedic_access_token');
      if (savedToken) {
        this.token = savedToken;
      }
      const savedHospital = localStorage.getItem('easymedic_hospital_id');
      if (savedHospital) {
        this.hospitalId = savedHospital;
      }
    }
  }

  public static setToken(token: string | null): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('easymedic_access_token', token);
      } else {
        localStorage.removeItem('easymedic_access_token');
      }
    }
  }

  public static getToken(): string | null {
    return this.token;
  }

  public static setHospitalId(id: string): void {
    this.hospitalId = id;
    if (typeof window !== 'undefined') {
      localStorage.setItem('easymedic_hospital_id', id);
    }
  }

  public static getHospitalId(): string {
    return this.hospitalId;
  }

  public static onUnauthorized(callback: () => void): () => void {
    this.unauthorizedListeners.push(callback);
    return () => {
      this.unauthorizedListeners = this.unauthorizedListeners.filter((cb) => cb !== callback);
    };
  }

  private static notifyUnauthorized(): void {
    this.setToken(null);
    this.unauthorizedListeners.forEach((cb) => {
      try {
        cb();
      } catch (err) {
        console.error('Error in unauthorized listener:', err);
      }
    });
  }

  private static getHeaders(customHeaders?: HeadersInit): Headers {
    const headers = new Headers(customHeaders);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    headers.set('Accept', 'application/json');
    headers.set('X-Hospital-Id', this.hospitalId);

    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    return headers;
  }

  public static buildQueryString(params?: Record<string, string | number | boolean | undefined | null>): string {
    if (!params) return '';
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, String(val));
      }
    });
    const qs = searchParams.toString();
    return qs ? `?${qs}` : '';
  }

  public static async get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>,
    options?: RequestInit,
  ): Promise<T> {
    const qs = this.buildQueryString(params);
    const url = `${ApiConfig.API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}${qs}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(options?.headers),
      ...options,
    });

    return this.handleResponse<T>(res);
  }

  public static async post<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    const url = `${ApiConfig.API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(options?.headers),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });

    return this.handleResponse<T>(res);
  }

  public static async patch<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    const url = `${ApiConfig.API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(options?.headers),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });

    return this.handleResponse<T>(res);
  }

  public static async delete<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${ApiConfig.API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(options?.headers),
      ...options,
    });

    return this.handleResponse<T>(res);
  }

  private static async handleResponse<T>(res: Response): Promise<T> {
    const contentType = res.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');

    if (!res.ok) {
      if (res.status === 401) {
        this.notifyUnauthorized();
      }

      if (isJson) {
        const errorData = (await res.json()) as ApiErrorPayload;
        const message = Array.isArray(errorData.message)
          ? errorData.message.join(', ')
          : errorData.message || `Request failed with status ${res.status}`;
        throw new ApiError(message, res.status, errorData.message);
      }
      throw new ApiError(`HTTP ${res.status}: ${res.statusText}`, res.status);
    }

    if (isJson) {
      const json = (await res.json()) as ApiResponse<T>;
      // Unwrap NestJS TransformInterceptor: { success: true, data: T }
      if (json && typeof json === 'object' && 'data' in json && 'success' in json) {
        return json.data;
      }
      return json as unknown as T;
    }

    return null as unknown as T;
  }
}
