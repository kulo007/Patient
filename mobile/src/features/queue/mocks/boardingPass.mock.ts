export interface DigitalBoardingPassData {
  appointmentId: string;
  tokenNumber: number;
  qrPayload: string;
  patientName: string;
  medicalId: string;
  doctorName: string;
  doctorSpecialty: string;
  hospitalName: string;
  locationAddress: string;
  roomNumber: string;
  appointmentDate: string;
  appointmentTime: string;
  reportingWindow: string;
  consultationFeePaid: number;
  securityHash: string;
}

export const mockBoardingPassData: DigitalBoardingPassData = {
  appointmentId: '14',
  tokenNumber: 14,
  qrPayload: 'OPD-PATIENT-TOKEN-14-PAT-101-20260925-SEC98273',
  patientName: 'Alex Johnson',
  medicalId: 'PID-8849-2026',
  doctorName: 'Dr. Sarah Jenkins',
  doctorSpecialty: 'Cardiologist',
  hospitalName: 'Apollo Multispecialty Clinic',
  locationAddress: '21 Greams Road, Thousand Lights, Chennai',
  roomNumber: 'Room 204 (2nd Floor, OPD Wing B)',
  appointmentDate: 'Saturday, Sep 26, 2026',
  appointmentTime: '10:30 AM',
  reportingWindow: '10:15 AM - 10:25 AM',
  consultationFeePaid: 520,
  securityHash: '8f92a47e11c9',
};
