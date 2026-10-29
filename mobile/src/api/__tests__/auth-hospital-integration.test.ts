import { useAuthStore } from '@/store/auth.store';
import { useHospitalStore } from '@/store/hospital.store';
import { Config } from '@/constants/config';

// Mock SecureStore
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('Auth and Hospital Store Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
    useHospitalStore.setState({
      activeHospital: null,
      memberships: [],
      isLoadingMemberships: false,
      membershipError: null,
    });
  });

  it('stores and updates accessToken and refreshToken upon login/refresh', () => {
    useAuthStore.getState().setTokens('access_123', 'refresh_456');

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe('access_123');
    expect(state.refreshToken).toBe('refresh_456');
  });

  it('clears all tokens and resets authentication on logout', () => {
    useAuthStore.setState({
      user: { id: 'patient_1', phoneNumber: '+919876543210', fullName: 'Test Patient', isProfileComplete: true },
      accessToken: 'access_123',
      refreshToken: 'refresh_456',
      isAuthenticated: true,
    });

    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.user).toBeNull();
  });

  it('manages active hospital context and membership status', () => {
    useHospitalStore.getState().setActiveHospital({
      hospitalId: 'hosp-uuid-1',
      hospitalName: 'City Care Hospital',
      status: 'ACTIVE',
    });

    expect(useHospitalStore.getState().activeHospital?.hospitalId).toBe('hosp-uuid-1');
    expect(useHospitalStore.getState().activeHospital?.hospitalName).toBe('City Care Hospital');

    useHospitalStore.getState().setMemberships([
      {
        id: 'mem-1',
        hospitalId: 'hosp-uuid-1',
        status: 'ACTIVE',
        joinedAt: '2026-01-01',
        hospital: { name: 'City Care Hospital', status: 'ACTIVE' },
      },
      {
        id: 'mem-2',
        hospitalId: 'hosp-uuid-2',
        status: 'PENDING',
        joinedAt: null,
        hospital: { name: 'Apollo Clinic', status: 'ACTIVE' },
      },
    ]);

    expect(useHospitalStore.getState().memberships.length).toBe(2);
    expect(useHospitalStore.getState().memberships[1].status).toBe('PENDING');
  });

  it('verifies Config environment resolution returns non-empty base URLs', () => {
    expect(Config.API_BASE_URL).toBeDefined();
    expect(Config.API_BASE_URL).toContain('/v1');
    expect(Config.WS_BASE_URL).toBeDefined();
    expect(Config.APP_VERSION).toBe('1.0.0');
  });
});
