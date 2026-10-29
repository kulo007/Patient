export interface AbdmEnrolProfile {
  abhaNumber: string;
  abhaAddress: string;
  name: string;
  mobileMasked: string;
  gender?: string;
  dob?: string;
}

export interface AbdmClientInterface {
  requestLinkOtp(
    identifier: string,
    method: 'AADHAAR' | 'MOBILE',
  ): Promise<{ abdmTxnId: string; maskedTarget: string }>;

  verifyLinkOtp(
    abdmTxnId: string,
    otp: string,
  ): Promise<AbdmEnrolProfile>;

  requestAadhaarOtp(
    aadhaarNumber: string,
  ): Promise<{ abdmTxnId: string; maskedMobile: string }>;

  verifyAadhaarOtp(
    abdmTxnId: string,
    otp: string,
    mobile?: string,
  ): Promise<{
    abdmTxnId: string;
    abhaNumber: string;
    name: string;
    mobileMasked: string;
    gender?: string;
    dob?: string;
    existingAbhaAddress?: string;
  }>;

  getAddressSuggestions(abdmTxnId: string): Promise<string[]>;

  createAbhaAddress(
    abdmTxnId: string,
    abhaAddress: string,
  ): Promise<AbdmEnrolProfile>;
}

export const ABDM_CLIENT = Symbol('ABDM_CLIENT');
