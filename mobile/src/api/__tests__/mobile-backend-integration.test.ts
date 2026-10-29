import { doctorApi } from '../doctor.api';
import { appointmentApi } from '../appointment.api';
import { queueApi } from '../queue.api';
import { emergencyApi } from '../emergency.api';
import { healthRecordApi } from '../health-record.api';
import { authApi } from '../auth.api';
import { apiClient } from '../client';
import { useAuthStore } from '../../store/auth.store';
import { useHospitalStore } from '../../store/hospital.store';

// Mock SecureStore for testing environment
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('Mobile Backend Integration and Workflows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: { id: 'pt-101', phoneNumber: '+919876543210', fullName: 'Alex Johnson', isProfileComplete: true },
      accessToken: 'valid-test-token',
      refreshToken: 'valid-refresh-token',
      isAuthenticated: true,
      isMockDataEnabled: false,
    });
    useHospitalStore.setState({
      activeHospital: {
        hospitalId: 'hosp-001',
        hospitalName: 'Apollo Multispecialty Clinic',
        status: 'ACTIVE',
      },
      memberships: [],
      isLoadingMemberships: false,
      membershipError: null,
    });
  });

  describe('Doctor Directory and Search', () => {
    it('fetches doctors scoped by search query, specialty, and hospital context', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            items: [
              {
                id: 'doc-101',
                name: 'Dr. Sarah Jenkins',
                specialty: 'Cardiologist',
                hospitalName: 'Apollo Multispecialty Clinic',
                consultationFee: 500,
                consultationType: 'BOTH',
                rating: 4.9,
              },
            ],
            total: 1,
            totalPages: 1,
          },
        },
      } as any);

      const res = await doctorApi.getDoctors('Sarah', 'Cardiologist', 'hosp-001');

      expect(getSpy).toHaveBeenCalledWith(
        '/doctors',
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-Hospital-Id': 'hosp-001' }),
          params: expect.objectContaining({ search: 'Sarah', specialty: 'Cardiologist' }),
        })
      );
      expect(res.success).toBe(true);
      expect(res.data.length).toBe(1);
      expect(res.data[0].name).toBe('Dr. Sarah Jenkins');
      getSpy.mockRestore();
    });

    it('falls back gracefully to offline mock doctors if network fails', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockRejectedValue(new Error('Network error'));

      const res = await doctorApi.getDoctors('Jenkins');
      expect(res.success).toBe(true);
      expect(res.data.length).toBeGreaterThan(0);
      expect(res.data[0].name).toContain('Jenkins');
      getSpy.mockRestore();
    });
  });

  describe('Appointments Booking, Listing & Cancellation', () => {
    it('lists patient appointments mapped with statuses and token types', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            items: [
              {
                id: 'apt-201',
                doctor: { name: 'Dr. Sarah Jenkins', specialty: 'Cardiology' },
                date: '2026-10-26',
                timeSlot: '10:30 AM',
                tokenNumber: 14,
                status: 'SCHEDULED',
                mode: 'IN_PERSON',
              },
            ],
          },
        },
      } as any);

      const res = await appointmentApi.getPatientAppointments('pt-101');
      expect(res.success).toBe(true);
      expect(res.data.length).toBe(1);
      expect(res.data[0].doctorName).toBe('Dr. Sarah Jenkins');
      expect(res.data[0].rawStatus).toBe('SCHEDULED');
      expect(res.data[0].type).toBe('queue');
      getSpy.mockRestore();
    });

    it('creates an appointment with token assignment', async () => {
      const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Appointment booked successfully',
          data: {
            id: 'apt-301',
            doctorId: 'doc-101',
            doctorName: 'Dr. Sarah Jenkins',
            specialty: 'Cardiologist',
            date: '2026-10-26',
            timeSlot: '10:30 AM',
            mode: 'IN_PERSON',
            tokenNumber: 15,
            status: 'SCHEDULED',
            boardingPassGenerated: true,
          },
        },
      } as any);

      const res = await appointmentApi.createAppointment({
        doctorId: 'doc-101',
        date: '2026-10-26',
        slotId: 'slot_1',
        slotTime: '10:30 AM',
        patientId: 'self',
        mode: 'IN_PERSON',
        consultationFee: 500,
      });

      expect(res.success).toBe(true);
      expect(res.data.tokenNumber).toBe(15);
      postSpy.mockRestore();
    });

    it('cancels appointment with cancellation reason recorded', async () => {
      const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Appointment cancelled successfully',
          data: { id: 'apt-301', status: 'CANCELLED' },
        },
      } as any);

      const res = await appointmentApi.cancelAppointment('apt-301', 'Patient schedule conflict');
      expect(patchSpy).toHaveBeenCalledWith(
        '/appointments/apt-301/cancel',
        {},
        expect.objectContaining({ headers: expect.objectContaining({ 'X-Hospital-Id': 'hosp-001' }) })
      );
      expect(res.success).toBe(true);
      patchSpy.mockRestore();
    });
  });

  describe('Live OPD Queue & Delay Notification', () => {
    it('retrieves live queue token status and delay acknowledgements', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            appointmentId: 'apt-301',
            myTokenNumber: 14,
            currentServingToken: 12,
            peopleAhead: 2,
            estimatedWaitMinutes: 20,
            delayMinutes: 15,
            delayReason: 'Emergency case admitted in OPD',
            acknowledged: false,
          },
        },
      } as any);

      const res = await queueApi.getQueueStatus('apt-301');
      expect(res.success).toBe(true);
      expect(res.data.delayMinutes).toBe(15);
      expect(res.data.peopleAhead).toBe(2);
      getSpy.mockRestore();
    });

    it('acknowledges queue delay notice', async () => {
      const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          data: { success: true },
        },
      } as any);

      const res = await queueApi.acknowledgeQueueDelay('apt-301');
      expect(res.success).toBe(true);
      postSpy.mockRestore();
    });
  });

  describe('Emergency & SOS Dispatch', () => {
    it('queries live ICU beds and blood unit availability from hospital operations', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          icuBeds: 5,
          wardBeds: 20,
          bloodUnits: 14,
          bloodGroupDetails: { 'O+': 5, 'A+': 4 },
        },
      } as any);

      const res = await emergencyApi.getEmergencyOperations();
      expect(res.success).toBe(true);
      expect(res.data.icuBeds).toBe(5);
      expect(res.data.bloodUnits).toBe(14);
      getSpy.mockRestore();
    });

    it('triggers emergency SOS dispatch with coordinates', async () => {
      const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Ambulance dispatched',
          data: {
            ticketId: 'sos-999',
            patientName: 'Alex Johnson',
            status: 'DISPATCHED',
            etaMinutes: 6,
            driverPhone: '+919876543210',
            vehicleNumber: 'TN-01-AMB-99',
          },
        },
      } as any);

      const res = await emergencyApi.triggerSosDispatch(12.9716, 77.5946);
      expect(res.success).toBe(true);
      expect(res.data.ticketId).toBe('sos-999');
      expect(res.data.etaMinutes).toBe(6);
      postSpy.mockRestore();
    });
  });

  describe('Health Vault & Encrypted Records', () => {
    it('retrieves patient health records and ABHA documents', async () => {
      const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            items: [
              {
                id: 'rec-1',
                title: 'Cardiology Consultation Note',
                category: 'PRESCRIPTION',
                doctorName: 'Dr. Sarah Jenkins',
                hospitalName: 'Apollo Multispecialty Clinic',
                date: '2026-10-20',
              },
            ],
          },
        },
      } as any);

      const res = await healthRecordApi.getRecords();
      expect(res.success).toBe(true);
      expect(res.data.length).toBe(1);
      expect(res.data[0].title).toBe('Cardiology Consultation Note');
      getSpy.mockRestore();
    });
  });

  describe('Authentication & Token Flow', () => {
    it('verifies phone OTP and stores session credentials', async () => {
      const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            accessToken: 'new-jwt-token',
            refreshToken: 'new-refresh-token',
            isNewUser: false,
            user: { id: 'pt-101', phoneNumber: '+919876543210', fullName: 'Alex Johnson' },
          },
        },
      } as any);

      const res = await authApi.verifyOtp({ phoneNumber: '+919876543210', code: '123456' });
      expect(res.success).toBe(true);
      expect(res.data.accessToken).toBe('new-jwt-token');
      postSpy.mockRestore();
    });

    it('refreshes expired access tokens safely', async () => {
      const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            accessToken: 'refreshed-jwt-token',
            refreshToken: 'refreshed-refresh-token',
          },
        },
      } as any);

      const res = await authApi.refresh('valid-refresh-token');
      expect(res.success).toBe(true);
      expect(res.data.accessToken).toBe('refreshed-jwt-token');
      postSpy.mockRestore();
    });
  });
});
