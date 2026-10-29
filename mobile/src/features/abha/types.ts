export type AbhaFlowType = 'ENTRY' | 'LINK' | 'CREATE' | 'SUCCESS';

export type AbhaOtpMethod = 'AADHAAR' | 'MOBILE';

export type LinkStep = 1 | 2;
export type CreateStep = 1 | 2 | 3 | 4;

export interface AbhaAccountModel {
  id: string;
  userId: string;
  abhaNumber: string;
  abhaAddress: string;
  nameMasked: string | null;
  mobileMasked: string | null;
  gender: string | null;
  dob: string | null;
  status: 'LINKED' | 'UNLINKED';
  linkedVia: 'LINK' | 'CREATE';
  linkedAt: string;
}

// ─── API Payload Types ────────────────────────────────────────────────────────

export interface LinkOtpRequest {
  identifier: string;
  method: AbhaOtpMethod;
}

export interface LinkOtpResponse {
  txnId: string;
  message: string;
  maskedTarget: string;
}

export interface LinkVerifyRequest {
  txnId: string;
  otp: string;
  consent: boolean;
}

export interface LinkVerifyResponse {
  success: boolean;
  message: string;
  account: AbhaAccountModel;
}

export interface CreateAadhaarOtpRequest {
  aadhaar: string;
  consent: boolean;
}

export interface CreateAadhaarOtpResponse {
  txnId: string;
  message: string;
  maskedMobile: string;
}

export interface CreateVerifyOtpRequest {
  txnId: string;
  otp: string;
  mobile?: string;
}

export interface CreateVerifyOtpResponse {
  txnId: string;
  verified: boolean;
  abhaNumber: string;
  name?: string;
  mobileMasked?: string;
  existingAbhaAddress?: string;
}

export interface CreateMobileRequest {
  txnId: string;
  mobile: string;
  email?: string;
}

export interface AddressSuggestionsResponse {
  suggestions: string[];
}

export interface CreateAddressRequest {
  txnId: string;
  abhaAddress: string;
}

export interface CreateAddressResponse {
  success: boolean;
  message: string;
  account: AbhaAccountModel;
}

export interface AbhaMeResponse {
  linked: boolean;
  account: AbhaAccountModel | null;
}
