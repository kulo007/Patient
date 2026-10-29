export type RecordCategory = 'ALL' | 'PRESCRIPTION' | 'LAB_REPORT' | 'ECG_DIAGNOSTIC' | 'CONSULTATION_NOTE';

export interface HealthVital {
  id: string;
  name: string;
  value: string;
  unit: string;
  status: 'NORMAL' | 'ELEVATED' | 'ATTENTION';
  lastUpdated: string;
  iconName: string;
}

export interface HealthRecordItem {
  id: string;
  title: string;
  category: RecordCategory;
  doctorName: string;
  hospitalName: string;
  date: string;
  fileFormat: 'PDF' | 'IMAGE' | 'DICOM';
  fileSize: string;
  fileUrl: string;
  summaryNote?: string;
  isAbhaSynced: boolean;
}

export const mockHealthVitals: HealthVital[] = [
  {
    id: 'vit_1',
    name: 'Blood Pressure',
    value: '120/80',
    unit: 'mmHg',
    status: 'NORMAL',
    lastUpdated: 'Today, 08:30 AM',
    iconName: 'heart-outline',
  },
  {
    id: 'vit_2',
    name: 'Heart Rate',
    value: '72',
    unit: 'bpm',
    status: 'NORMAL',
    lastUpdated: 'Today, 08:30 AM',
    iconName: 'pulse-outline',
  },
  {
    id: 'vit_3',
    name: 'Blood Sugar (Fasting)',
    value: '105',
    unit: 'mg/dL',
    status: 'ELEVATED',
    lastUpdated: 'Yesterday',
    iconName: 'water-outline',
  },
  {
    id: 'vit_4',
    name: 'SpO2 Oxygen',
    value: '98',
    unit: '%',
    status: 'NORMAL',
    lastUpdated: 'Today, 08:30 AM',
    iconName: 'fitness-outline',
  },
];

export const mockHealthRecords: HealthRecordItem[] = [
  {
    id: 'rec_101',
    title: 'Complete Lipid & CBC Blood Panel',
    category: 'LAB_REPORT',
    doctorName: 'Dr. Sarah Jenkins',
    hospitalName: 'Apollo Multispecialty Lab',
    date: 'Sep 18, 2026',
    fileFormat: 'PDF',
    fileSize: '2.4 MB',
    fileUrl: 'https://example.com/reports/blood-panel.pdf',
    summaryNote: 'All primary lipid parameters within normal reference range. Hemoglobin 14.2 g/dL.',
    isAbhaSynced: true,
  },
  {
    id: 'rec_102',
    title: 'Cardiology OPD Consultation Prescription',
    category: 'PRESCRIPTION',
    doctorName: 'Dr. Sarah Jenkins',
    hospitalName: 'Apollo Clinic',
    date: 'Sep 18, 2026',
    fileFormat: 'PDF',
    fileSize: '1.1 MB',
    fileUrl: 'https://example.com/rx/cardio-sep18.pdf',
    summaryNote: 'Prescribed Telmisartan 40mg (OD) & Atorvastatin 10mg (HS) for 30 days.',
    isAbhaSynced: true,
  },
  {
    id: 'rec_103',
    title: '12-Lead Resting ECG Report',
    category: 'ECG_DIAGNOSTIC',
    doctorName: 'Dr. Sarah Jenkins',
    hospitalName: 'Heart & Vascular Diagnostic Center',
    date: 'Sep 10, 2026',
    fileFormat: 'IMAGE',
    fileSize: '4.8 MB',
    fileUrl: 'https://example.com/ecg/ecg-sep10.jpg',
    summaryNote: 'Normal sinus rhythm at 74 bpm. No significant ST-segment changes.',
    isAbhaSynced: true,
  },
  {
    id: 'rec_104',
    title: 'General Physician Summary Note',
    category: 'CONSULTATION_NOTE',
    doctorName: 'Dr. Michael Chen',
    hospitalName: 'City Care Clinic',
    date: 'Aug 24, 2026',
    fileFormat: 'PDF',
    fileSize: '850 KB',
    fileUrl: 'https://example.com/notes/consult-aug24.pdf',
    summaryNote: 'Routine health checkup. Advised hydration & balanced diet.',
    isAbhaSynced: false,
  },
];
