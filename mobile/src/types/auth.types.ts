/**
 * Auth Types
 */

export interface RequestOtpPayload {
  phoneNumber: string;
}

export interface RequestOtpResponse {
  message: string;
  expiresInSeconds: number;
}

export interface VerifyOtpPayload {
  phoneNumber: string;
  code: string;
}

export interface GoogleAuthPayload {
  email?: string;
  name?: string;
  googleId?: string;
  idToken?: string;
  isNewUserTest?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: {
    id: string;
    phoneNumber?: string;
    email?: string;
    fullName?: string;
    isProfileComplete: boolean;
    provider?: 'GOOGLE' | 'MOBILE';
  };
}

export type VerifyOtpResponse = AuthResponse;

export interface UpdateProfilePayload {
  fullName: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  age?: number;
  maritalStatus?: string;
  address?: string;
  pinCode?: string;
  height?: string;
  weight?: string;
  allergies?: string;
  chronicConditions?: string;
  currentMedications?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;
  avatarUrl?: string;
  email?: string;
}

