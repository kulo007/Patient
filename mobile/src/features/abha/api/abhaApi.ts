import apiClient from '@/api/client';
import {
  LinkOtpRequest,
  LinkOtpResponse,
  LinkVerifyRequest,
  LinkVerifyResponse,
  CreateAadhaarOtpRequest,
  CreateAadhaarOtpResponse,
  CreateVerifyOtpRequest,
  CreateVerifyOtpResponse,
  CreateMobileRequest,
  AddressSuggestionsResponse,
  CreateAddressRequest,
  CreateAddressResponse,
  AbhaMeResponse,
} from '../types';

export const abhaApi = {
  // ─── Flow A: Link ─────────────────────────────────────────────────────────

  async requestLinkOtp(payload: LinkOtpRequest): Promise<LinkOtpResponse> {
    const res = await apiClient.post<LinkOtpResponse>('/abha/link/otp', payload);
    return res.data;
  },

  async verifyLinkOtp(payload: LinkVerifyRequest): Promise<LinkVerifyResponse> {
    const res = await apiClient.post<LinkVerifyResponse>('/abha/link/verify', payload);
    return res.data;
  },

  // ─── Flow B: Create ───────────────────────────────────────────────────────

  async requestCreateAadhaarOtp(
    payload: CreateAadhaarOtpRequest,
  ): Promise<CreateAadhaarOtpResponse> {
    const res = await apiClient.post<CreateAadhaarOtpResponse>(
      '/abha/create/aadhaar-otp',
      payload,
    );
    return res.data;
  },

  async verifyCreateOtp(
    payload: CreateVerifyOtpRequest,
  ): Promise<CreateVerifyOtpResponse> {
    const res = await apiClient.post<CreateVerifyOtpResponse>(
      '/abha/create/verify-otp',
      payload,
    );
    return res.data;
  },

  async saveCreateMobile(
    payload: CreateMobileRequest,
  ): Promise<{ txnId: string; success: boolean }> {
    const res = await apiClient.post<{ txnId: string; success: boolean }>(
      '/abha/create/mobile',
      payload,
    );
    return res.data;
  },

  async getAddressSuggestions(
    txnId: string,
  ): Promise<AddressSuggestionsResponse> {
    const res = await apiClient.get<AddressSuggestionsResponse>(
      `/abha/create/address-suggestions?txnId=${encodeURIComponent(txnId)}`,
    );
    return res.data;
  },

  async createAddress(
    payload: CreateAddressRequest,
  ): Promise<CreateAddressResponse> {
    const res = await apiClient.post<CreateAddressResponse>(
      '/abha/create/address',
      payload,
    );
    return res.data;
  },

  // ─── Profile, Unlink, Skip ────────────────────────────────────────────────

  async getMe(): Promise<AbhaMeResponse> {
    const res = await apiClient.get<AbhaMeResponse>('/abha/me');
    return res.data;
  },

  async unlinkMe(): Promise<{ success: boolean; message: string }> {
    const res = await apiClient.delete<{ success: boolean; message: string }>(
      '/abha/me',
    );
    return res.data;
  },

  async skip(): Promise<{ success: boolean }> {
    const res = await apiClient.post<{ success: boolean }>('/abha/skip');
    return res.data;
  },
};
