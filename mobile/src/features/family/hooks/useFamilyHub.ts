import { useState, useCallback, useEffect } from 'react';
import { FamilyMember, mockFamilyMembers, AccessPermission } from '../mocks/family.mock';
import { familyApi } from '@/api/family.api';
import { useAuthStore } from '@/store/auth.store';

export const useFamilyHub = () => {
  const { isMockDataEnabled, user } = useAuthStore();
  
  const defaultPrimaryMember: FamilyMember = {
    id: user?.id || 'self',
    medicalId: 'PID-NEW',
    fullName: user?.fullName || 'Patient',
    age: 30, // Default or parse from DOB
    gender: user?.gender || 'Other',
    relationship: 'SPOUSE', // Self technically, but types restrict it
    isPrimaryAccount: true,
    permissionLevel: 'FULL_ACCESS',
    abhaLinked: false,
  };

  const [members, setMembers] = useState<FamilyMember[]>(isMockDataEnabled ? mockFamilyMembers : [defaultPrimaryMember]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await familyApi.getMembers();
      if (response.success && response.data && response.data.length > 0) {
        setMembers(isMockDataEnabled ? mockFamilyMembers : response.data);
      } else {
        setMembers(isMockDataEnabled ? mockFamilyMembers : [defaultPrimaryMember]);
      }
    } catch (err: any) {
      if (err.message === 'Network Error' || !err.response) {
        setError('Network error. Loaded cached family profiles.');
      } else {
        setError(err.message || 'Failed to load family members.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const addDependent = async (
    memberData: Omit<FamilyMember, 'id' | 'isPrimaryAccount' | 'medicalId'>
  ) => {
    setIsSubmitting(true);
    try {
      const newMember: FamilyMember = {
        ...memberData,
        id: 'fam_' + Date.now(),
        medicalId: `PID-${Math.floor(1000 + Math.random() * 9000)}-2026`,
        isPrimaryAccount: false,
      };
      setMembers((prev) => [...prev, newMember]);
      return true;
    } catch (err: any) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updatePermissions = (memberId: string, permissionLevel: AccessPermission) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, permissionLevel } : m))
    );
  };

  return {
    members,
    primaryMember: members.find((m) => m.isPrimaryAccount),
    dependents: members.filter((m) => !m.isPrimaryAccount),
    isLoading,
    isRefreshing,
    isSubmitting,
    error,
    refetch: () => fetchMembers(false),
    refresh: () => fetchMembers(true),
    addDependent,
    updatePermissions,
  };
};

