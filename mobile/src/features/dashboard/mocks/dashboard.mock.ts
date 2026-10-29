export interface ActiveQueueToken {
  id: string;
  tokenNumber: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar?: string;
  estimatedWaitMinutes: number;
  patientsAhead: number;
  clinicName: string;
  status: 'SERVING' | 'WAITING' | 'DELAYED';
}

export interface QuickServiceItem {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  route: string;
  badge?: string;
}

export interface SpecialtyItem {
  id: string;
  name: string;
  iconName: string;
}

export interface PrescriptionUpdate {
  id: string;
  doctorName: string;
  date: string;
  medicineCount: number;
  status: 'ACTIVE' | 'REFILL_DUE';
}

export interface DashboardData {
  patientName: string;
  unreadNotifications: number;
  activeQueue: ActiveQueueToken | null;
  quickServices: QuickServiceItem[];
  specialties: SpecialtyItem[];
  recentPrescription: PrescriptionUpdate | null;
}

export const mockDashboardData: DashboardData = {
  patientName: 'Alex Johnson',
  unreadNotifications: 3,
  activeQueue: {
    id: 'tok_101',
    tokenNumber: '#14',
    doctorName: 'Dr. Sarah Jenkins',
    doctorSpecialty: 'Cardiologist',
    estimatedWaitMinutes: 12,
    patientsAhead: 3,
    clinicName: 'Apollo Multispecialty Clinic',
    status: 'WAITING',
  },
  quickServices: [
    {
      id: 'srv_1',
      title: 'Book Doctor',
      subtitle: 'In-clinic / Tele',
      iconName: 'calendar-outline',
      route: '/doctors',
    },
    {
      id: 'srv_2',
      title: 'Live Queue',
      subtitle: 'Track Token',
      iconName: 'time-outline',
      route: '/appointments/queue/14',
      badge: 'Active',
    },
    {
      id: 'srv_3',
      title: 'Health Vault',
      subtitle: 'Records & Rx',
      iconName: 'folder-open-outline',
      route: '/(main)/vault',
    },
    {
      id: 'srv_4',
      title: 'Emergency SOS',
      subtitle: 'Instant Triage',
      iconName: 'alert-circle-outline',
      route: '/emergency',
      badge: '24x7',
    },
  ],
  specialties: [
    { id: 'sp_1', name: 'General Physician', iconName: 'medkit-outline' },
    { id: 'sp_2', name: 'Cardiology', iconName: 'heart-outline' },
    { id: 'sp_3', name: 'Dermatology', iconName: 'sparkles-outline' },
    { id: 'sp_4', name: 'Pediatrics', iconName: 'accessibility-outline' },
    { id: 'sp_5', name: 'Orthopedics', iconName: 'body-outline' },
  ],
  recentPrescription: {
    id: 'rx_88',
    doctorName: 'Dr. Sarah Jenkins',
    date: 'Sep 18, 2026',
    medicineCount: 3,
    status: 'ACTIVE',
  },
};
