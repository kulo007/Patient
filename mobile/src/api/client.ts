import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { Config } from '@/constants/config';
import { useAuthStore } from '@/store/auth.store';
import { ApiResponse, ApiErrorResponse } from '@/types/api.types';

// Dynamic provider to break circular import cycle: client -> hospital.store -> hospital.api -> client
let getActiveHospitalId: (() => string | undefined) | null = null;

export const setHospitalIdProvider = (provider: () => string | undefined) => {
  getActiveHospitalId = provider;
};

export const apiClient = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: Config.REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-App-Version': Config.APP_VERSION,
  },
});

// Request Interceptor: Attach bearer access token and active hospital context
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Ensure baseURL is dynamically synchronized with Config
  if (!config.baseURL) {
    config.baseURL = Config.API_BASE_URL;
  }
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  const activeHospitalId = getActiveHospitalId ? getActiveHospitalId() : undefined;
  if (activeHospitalId && config.headers && !config.headers['X-Hospital-Id'] && !config.headers['x-hospital-id']) {
    config.headers['X-Hospital-Id'] = activeHospitalId;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response Interceptor: Unwrap NestJS ApiResponse format & handle expired sessions / 401
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    // If wrapped in success transform interceptor
    if (response.data && response.data.success !== undefined) {
      return response;
    }
    return response;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response) {
      const errorData = error.response.data;
      const message = errorData?.message || 'Server error occurred';

      // Handle 401 Unauthorized with token refresh if possible
      if (error.response.status === 401 && originalRequest && !originalRequest._retry) {
        // Skip refresh for auth endpoints themselves (e.g. login, verify, refresh)
        const isAuthEndpoint = originalRequest.url?.includes('/auth/');
        const refreshToken = useAuthStore.getState().refreshToken;

        if (refreshToken && !isAuthEndpoint) {
          if (isRefreshing) {
            return new Promise((resolve, reject) => {
              failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return apiClient(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          isRefreshing = true;

          try {
            // Direct axios call to avoid circular interceptor recursion
            const refreshResponse = await axios.post<ApiResponse<{ accessToken: string; refreshToken?: string }>>(
              `${Config.API_BASE_URL}/auth/refresh`,
              { refreshToken },
              {
                headers: {
                  'Content-Type': 'application/json',
                  'X-App-Version': Config.APP_VERSION,
                },
                timeout: Config.REQUEST_TIMEOUT_MS,
              }
            );

            const newTokens = refreshResponse.data?.data;
            if (newTokens?.accessToken) {
              useAuthStore.getState().setTokens(newTokens.accessToken, newTokens.refreshToken);
              processQueue(null, newTokens.accessToken);
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
              }
              return apiClient(originalRequest);
            }
          } catch (refreshErr) {
            processQueue(refreshErr, null);
            useAuthStore.getState().logout();
            return Promise.reject(new Error('Session expired. Please log in again.'));
          } finally {
            isRefreshing = false;
          }
        } else {
          useAuthStore.getState().logout();
        }
      } else if (error.response.status === 401 && originalRequest?._retry) {
        useAuthStore.getState().logout();
      }

      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(new Error('Network error. Please check your internet connection.'));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
