import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ScreenContainer,
  SectionHeader,
  SearchBar,
  LoadingState,
  ErrorState,
  HomeSkeleton,
  Skeleton,
} from '@/components/common';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { QueueSummaryCard } from '@/features/dashboard/components/QueueSummaryCard';
import { QuickServiceCard } from '@/features/dashboard/components/QuickServiceCard';
import { SpecialtyChip } from '@/features/dashboard/components/SpecialtyChip';
import { PrescriptionUpdateCard } from '@/features/dashboard/components/PrescriptionUpdateCard';
import { mockDashboardData, SpecialtyItem } from '@/features/dashboard/mocks/dashboard.mock';
import { useAuthStore } from '@/store/auth.store';
import { useHospitalStore } from '@/store/hospital.store';
import { specialtyApi, HospitalSpecialty } from '@/api/specialty.api';
import { spacing, colors, typography } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pull live user and hospital state from the stores
  const isMockDataEnabled = useAuthStore((s) => s.isMockDataEnabled);
  const userName = useAuthStore((s) => s.user?.fullName);
  const userAvatar = useAuthStore((s) => s.user?.avatarUrl);
  const activeHospital = useHospitalStore((s) => s.activeHospital);
  const loadMemberships = useHospitalStore((s) => s.loadMemberships);

  const [specialtiesList, setSpecialtiesList] = useState<SpecialtyItem[]>(mockDashboardData.specialties);
  const [isSpecialtiesLoading, setIsSpecialtiesLoading] = useState(false);
  const [specialtiesError, setSpecialtiesError] = useState<string | null>(null);

  const displayName = userName || 'Patient';

  const fetchHospitalSpecialties = useCallback(async (hospitalId: string) => {
    setIsSpecialtiesLoading(true);
    setSpecialtiesError(null);
    try {
      const res = await specialtyApi.list(hospitalId);
      const items: HospitalSpecialty[] = res.data?.items || [];
      if (items.length > 0) {
        setSpecialtiesList(
          items.map((sp) => ({
            id: sp.id,
            name: sp.name,
            iconName: 'medkit-outline',
          }))
        );
      } else {
        setSpecialtiesList([]);
      }
    } catch (err: any) {
      if (isMockDataEnabled) {
        setSpecialtiesList(mockDashboardData.specialties);
      } else {
        setSpecialtiesError(err.message || 'Could not load specialties for this hospital.');
      }
    } finally {
      setIsSpecialtiesLoading(false);
    }
  }, [isMockDataEnabled]);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  useEffect(() => {
    if (activeHospital?.hospitalId && activeHospital.status === 'ACTIVE') {
      fetchHospitalSpecialties(activeHospital.hospitalId);
    } else if (!isMockDataEnabled) {
      setSpecialtiesList([]);
    }
  }, [activeHospital, fetchHospitalSpecialties, isMockDataEnabled]);

  const data = isMockDataEnabled
    ? { ...mockDashboardData, patientName: displayName }
    : {
        ...mockDashboardData,
        patientName: displayName,
        unreadNotifications: 0,
        activeQueue: null,
        recentPrescription: null,
      };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      await new Promise((res) => setTimeout(res, 800));
    } catch {
      setError('Failed to refresh dashboard data.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <ScreenContainer padding="none">
      <DashboardHeader
        patientName={displayName}
        avatarUrl={userAvatar}
        unreadCount={data.unreadNotifications}
        onNotificationPress={() => router.push('/notifications' as any)}
        onProfilePress={() => router.push('/more/profile' as any)}
      />

      {isLoading ? (
        <HomeSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={onRefresh} retryText="Reload Dashboard" />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#05A970']} />
          }
        >
          <View style={styles.searchPadding}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search doctor, clinic, or specialty..."
              onFilterPress={() => router.push('/doctors' as any)}
            />
          </View>

          {data.activeQueue ? (
            <QueueSummaryCard
              queue={data.activeQueue}
              onPressTrack={() => router.push(`/appointments/queue/${data.activeQueue?.id || '14'}` as any)}
            />
          ) : null}

          <View style={styles.sectionMargin}>
            <SectionHeader title="Quick Services" />
            <View style={styles.gridContainer}>
              {data.quickServices.map((srv) => (
                <QuickServiceCard
                  key={srv.id}
                  item={srv}
                  onPress={() => router.push(srv.route as any)}
                />
              ))}
            </View>
          </View>

          <View style={styles.sectionMargin}>
            <SectionHeader
              title={activeHospital?.hospitalName ? `Specialties • ${activeHospital.hospitalName}` : 'Explore Specialties'}
              actionText="See All"
              onActionPress={() => router.push('/doctors' as any)}
            />
            {isSpecialtiesLoading ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} width={100} height={36} radius={18} />
                ))}
              </ScrollView>
            ) : specialtiesError ? (
              <View style={styles.specialtyErrorContainer}>
                <Text style={styles.specialtyErrorText}>{specialtiesError}</Text>
                {activeHospital?.hospitalId && (
                  <TouchableOpacity
                    onPress={() => fetchHospitalSpecialties(activeHospital.hospitalId)}
                    style={styles.retryButton}
                  >
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : specialtiesList.length === 0 ? (
              <View style={styles.specialtyEmptyContainer}>
                <Text style={styles.specialtyEmptyText}>
                  {activeHospital
                    ? 'No specialties published by this hospital yet.'
                    : 'Select a hospital to view available specialties.'}
                </Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                {specialtiesList.map((sp) => (
                  <SpecialtyChip
                    key={sp.id}
                    item={sp}
                    onPress={() => router.push(`/doctors?specialty=${encodeURIComponent(sp.name)}` as any)}
                  />
                ))}
              </ScrollView>
            )}
          </View>

          {data.recentPrescription ? (
            <View style={styles.sectionMargin}>
              <SectionHeader
                title="Recent Medical Records"
                actionText="View Vault"
                onActionPress={() => router.push('/(main)/vault' as any)}
              />
              <PrescriptionUpdateCard
                prescription={data.recentPrescription}
                onPressView={() => router.push('/(main)/vault' as any)}
              />
            </View>
          ) : null}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['4xl'],
  },
  searchPadding: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  sectionMargin: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  horizontalScroll: {
    paddingRight: spacing.lg,
  },
  specialtyLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  specialtyStatusText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  specialtyErrorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  specialtyErrorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
  retryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },
  retryButtonText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  specialtyEmptyContainer: {
    paddingVertical: spacing.md,
  },
  specialtyEmptyText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
});
