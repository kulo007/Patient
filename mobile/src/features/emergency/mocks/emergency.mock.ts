export type EmergencyServiceType = 'AMBULANCE_DISPATCH' | 'CASUALTY_ICU' | '24X7_PHARMACY' | 'BLOOD_BANK';

export interface EmergencyContactInfo {
  id: string;
  name: string;
  phoneNumber: string;
  displayPhone: string;
  serviceType: EmergencyServiceType;
  hospitalName: string;
  locationAddress: string;
  latitude: number;
  longitude: number;
  availableBedsCount?: number;
  icuBedsCount?: number;
  isAvailable24x7: boolean;
}

export interface EmergencyTicket {
  ticketId: string;
  patientName: string;
  status: 'DISPATCHED' | 'EN_ROUTE' | 'ARRIVED';
  etaMinutes: number;
  driverPhone: string;
  vehicleNumber: string;
}

export const mockEmergencyContacts: EmergencyContactInfo[] = [
  {
    id: 'emg_1',
    name: 'Apollo Hospital 24x7 Casualty & Trauma',
    phoneNumber: '+914428290200',
    displayPhone: '+91 44 2829 0200',
    serviceType: 'CASUALTY_ICU',
    hospitalName: 'Apollo Multispecialty Hospital',
    locationAddress: '21 Greams Road, Thousand Lights, Chennai',
    latitude: 13.0604,
    longitude: 80.2496,
    availableBedsCount: 14,
    icuBedsCount: 4,
    isAvailable24x7: true,
  },
  {
    id: 'emg_2',
    name: 'Emergency Ambulance Dispatch (SOS)',
    phoneNumber: '+911080001080',
    displayPhone: '108 / +91 108 000 1080',
    serviceType: 'AMBULANCE_DISPATCH',
    hospitalName: 'Central OPD Emergency Fleet',
    locationAddress: 'Stationed at Anna Flyover Hub',
    latitude: 13.0600,
    longitude: 80.2500,
    isAvailable24x7: true,
  },
  {
    id: 'emg_3',
    name: '24x7 Express OPD Pharmacy',
    phoneNumber: '+914428293344',
    displayPhone: '+91 44 2829 3344',
    serviceType: '24X7_PHARMACY',
    hospitalName: 'Apollo 24x7 Pharmacy Block',
    locationAddress: 'Ground Floor, Gate 2, Greams Road',
    latitude: 13.0605,
    longitude: 80.2498,
    isAvailable24x7: true,
  },
];
