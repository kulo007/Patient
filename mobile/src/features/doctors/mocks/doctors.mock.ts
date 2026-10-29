export type ConsultationType = 'IN_CLINIC' | 'TELECONSULT' | 'BOTH';

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  avatarUrl: string | null;
  hospitalName: string;
  location: string;
  consultationType: ConsultationType;
  consultationFee: number;
  nextAvailableSlot: string;
  aboutBio: string;
}

export interface DoctorFilterOptions {
  searchQuery: string;
  specialty: string | null;
  consultationType: ConsultationType | 'ALL';
}

export const mockDoctorsList: Doctor[] = [
  {
    id: 'doc-101',
    name: 'Dr. Sarah Jenkins',
    title: 'MBBS, MD (Cardiology)',
    specialty: 'Cardiologist',
    experienceYears: 12,
    rating: 4.9,
    reviewCount: 128,
    isVerified: true,
    avatarUrl: null,
    hospitalName: 'Apollo Multispecialty Clinic',
    location: 'Greams Road, Chennai',
    consultationType: 'BOTH',
    consultationFee: 500,
    nextAvailableSlot: 'Today, 10:30 AM',
    aboutBio: 'Senior Consultant Cardiologist specializing in preventive cardiology, hypertension management, echocardiography, and non-invasive cardiac care.',
  },
  {
    id: 'doc-102',
    name: 'Dr. Michael Chen',
    title: 'MBBS, DNB (General Medicine)',
    specialty: 'General Physician',
    experienceYears: 8,
    rating: 4.8,
    reviewCount: 94,
    isVerified: true,
    avatarUrl: null,
    hospitalName: 'City Care Health Center',
    location: 'Anna Nagar, Chennai',
    consultationType: 'IN_CLINIC',
    consultationFee: 400,
    nextAvailableSlot: 'Today, 11:15 AM',
    aboutBio: 'Experienced General Physician with expertise in chronic disease management, seasonal infection diagnosis, and family health wellness.',
  },
  {
    id: 'doc-103',
    name: 'Dr. Priya Sharma',
    title: 'MBBS, MD (Dermatology)',
    specialty: 'Dermatologist',
    experienceYears: 10,
    rating: 4.9,
    reviewCount: 210,
    isVerified: true,
    avatarUrl: null,
    hospitalName: 'Skin & Aesthetics Institute',
    location: 'T. Nagar, Chennai',
    consultationType: 'TELECONSULT',
    consultationFee: 600,
    nextAvailableSlot: 'Tomorrow, 02:00 PM',
    aboutBio: 'Board-certified Dermatologist focusing on clinical dermatology, pediatric skin conditions, acne treatments, and laser skin care.',
  },
  {
    id: 'doc-104',
    name: 'Dr. Rajesh Varma',
    title: 'MBBS, MS (Orthopedics)',
    specialty: 'Orthopedic Surgeon',
    experienceYears: 15,
    rating: 4.7,
    reviewCount: 88,
    isVerified: true,
    avatarUrl: null,
    hospitalName: 'Bone & Joint Speciality Hospital',
    location: 'Adyar, Chennai',
    consultationType: 'BOTH',
    consultationFee: 700,
    nextAvailableSlot: 'Tomorrow, 04:30 PM',
    aboutBio: 'Specialist Orthopedic Surgeon specializing in joint replacement, sports injury rehab, and spine management.',
  },
];
