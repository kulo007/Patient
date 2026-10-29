export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type Language = 'en' | 'ta';

export interface PatientProfile {
  id: string;
  fullName: string;
  phone: string;
  dob: string;           // ISO date string
  gender: Gender;
  bloodGroup: BloodGroup | null;
  avatarUrl: string | null;
  abhaId: string | null;
  abhaLinked: boolean;
  activeClinicId: string | null;
  languagePref: Language;
}
