import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, PrimaryButton, Divider, StatusBadge, EmptyState, ErrorState, LoadingState, SkeletonList, SkeletonCard, ListFooterLoader, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { hospitalApi, ActiveHospital } from '@/api/hospital.api';
import { useHospitalStore } from '@/store/hospital.store';
import { useAuthStore } from '@/store/auth.store';

const mockHospitals = [
  {
    id: 'hosp-1',
    name: 'Apollo Spectra Hospitals',
    address: 'Tardeo, Mumbai',
    distance: '2.5 km',
    rating: 4.8,
    type: 'Multispecialty',
    insuranceAccepted: true,
  },
  {
    id: 'hosp-2',
    name: 'Fortis Hospital',
    address: 'Mulund West, Mumbai',
    distance: '5.1 km',
    rating: 4.6,
    type: 'Cardiology Center',
    insuranceAccepted: true,
  },
  {
    id: 'hosp-3',
    name: 'City Care Clinic',
    address: 'Vashi, Navi Mumbai',
    distance: '1.2 km',
    rating: 4.2,
    type: 'General Clinic',
    insuranceAccepted: false,
  },
];

export default function HospitalDirectoryScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'NEARBY' | 'INSURANCE'>('ALL');
  const [hospitals, setHospitals] = useState<any[]>(mockHospitals);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionHospitalId, setActionHospitalId] = useState<string | null>(null);

  const activeHospital = useHospitalStore((s) => s.activeHospital);
  const memberships = useHospitalStore((s) => s.memberships);
  const loadMemberships = useHospitalStore((s) => s.loadMemberships);
  const selectHospitalById = useHospitalStore((s) => s.selectHospitalById);
  const setActiveHospital = useHospitalStore((s) => s.setActiveHospital);
  const isMockDataEnabled = useAuthStore((s) => s.isMockDataEnabled);

  const fetchHospitals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [hospRes, _] = await Promise.all([
        hospitalApi.listActive(),
        loadMemberships().catch(() => []),
      ]);

      if (hospRes.data && hospRes.data.length > 0) {
        setHospitals(
          hospRes.data.map((h: ActiveHospital) => ({
            id: h.id,
            name: h.name,
            address: h.address,
            distance: '1.5 km',
            rating: 4.8,
            type: h.isAvailable24x7 ? '24x7 Facility' : 'Multispecialty',
            insuranceAccepted: true,
            contactPhone: h.contactPhone,
          }))
        );
      } else if (!isMockDataEnabled) {
        setHospitals([]);
      }
    } catch (err: any) {
      if (!isMockDataEnabled) {
        setError(err.message || 'Failed to load hospitals.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadMemberships, isMockDataEnabled]);

  useEffect(() => {
    fetchHospitals();
  }, [fetchHospitals]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchHospitals();
    } finally {
      setRefreshing(false);
    }
  }, [fetchHospitals]);

  const [popupConfig, setPopupConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: PopupType;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const closePopup = () => setPopupConfig((prev) => ({ ...prev, visible: false }));

  const handleRequestOrSelect = async (hospital: any) => {
    const mem = memberships.find((m) => m.hospitalId === hospital.id);
    if (mem?.status === 'ACTIVE') {
      selectHospitalById(hospital.id);
      setPopupConfig({
        visible: true,
        title: 'Active Hospital Set',
        message: `You are now browsing ${hospital.name}.`,
        type: 'success',
      });
      return;
    }

    setActionHospitalId(hospital.id);
    try {
      await hospitalApi.requestMembership(hospital.id);
      await loadMemberships();
      setPopupConfig({
        visible: true,
        title: 'Association Requested',
        message: `Membership request submitted for ${hospital.name}. Hospital Admin will review and activate your association.`,
        type: 'info',
      });
    } catch (err: any) {
      setPopupConfig({
        visible: true,
        title: 'Request Failed',
        message: err.message || 'Unable to submit membership request.',
        type: 'error',
      });
    } finally {
      setActionHospitalId(null);
    }
  };

  const filteredHospitals = hospitals.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.address && h.address.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;
    if (selectedFilter === 'INSURANCE' && !h.insuranceAccepted) return false;
    return true;
  });

  const handleBook = (hospitalName: string) => {
    setPopupConfig({
      visible: true,
      title: 'Book Appointment',
      message: `Searching for doctors at ${hospitalName}...`,
      type: 'info',
    });
  };

  const handleDirections = () => {
    setPopupConfig({
      visible: true,
      title: 'Directions',
      message: 'Opening Maps navigation...',
      type: 'info',
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Hospital Directory" onBackPress={() => router.back()} />
      
      <View style={styles.topContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search hospitals by name or location..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['ALL', 'NEARBY', 'INSURANCE'].map((f) => (
            <TouchableOpacity 
              key={f} 
              style={[styles.filterChip, selectedFilter === f && styles.filterChipActive]}
              onPress={() => setSelectedFilter(f as any)}
            >
              <Text style={[styles.filterChipText, selectedFilter === f && styles.filterChipTextActive]}>
                {f === 'INSURANCE' ? 'Insurance Accepted' : f === 'NEARBY' ? 'Nearest First' : 'All'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading && !refreshing ? (
        <View style={styles.scrollContent}>
          <SkeletonList count={3} />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchHospitals} retryText="Reload Directory" />
      ) : (
        <FlatList
          data={filteredHospitals}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            <ListFooterLoader
              isLoadingMore={false}
              hasMore={false}
              endMessage={filteredHospitals.length > 0 ? "You've reached the end of the directory." : undefined}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="business-outline"
              title="No Hospitals Found"
              message="No facilities match your search criteria. Try a different query or pull down to refresh."
            />
          }
          renderItem={({ item: hosp }) => {
            const membership = memberships.find((m) => m.hospitalId === hosp.id);
            const isActiveTenant = activeHospital?.hospitalId === hosp.id;
            const isPending = membership?.status === 'PENDING';
            const isMember = membership?.status === 'ACTIVE';

            return (
              <Card key={hosp.id} style={styles.hospitalCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.headerInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={styles.hospitalName}>{hosp.name}</Text>
                      {isActiveTenant && (
                        <StatusBadge variant="success" label="Selected" />
                      )}
                      {!isActiveTenant && isMember && (
                        <StatusBadge variant="info" label="Associated" />
                      )}
                      {isPending && (
                        <StatusBadge variant="warning" label="Pending Approval" />
                      )}
                    </View>
                    <Text style={styles.hospitalType}>{hosp.type}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#FFF" />
                    <Text style={styles.ratingText}>{hosp.rating}</Text>
                  </View>
                </View>

                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                  <Text style={styles.addressText}>{hosp.address}</Text>
                  <Text style={styles.distanceText}> • {hosp.distance}</Text>
                </View>

                {hosp.insuranceAccepted && (
                  <View style={styles.insuranceTag}>
                    <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                    <Text style={styles.insuranceText}>Cashless Insurance Accepted</Text>
                  </View>
                )}

                <Divider style={styles.divider} />

                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.actionBtn} onPress={handleDirections}>
                    <Ionicons name="navigate-outline" size={18} color={colors.primary} />
                    <Text style={styles.actionBtnText}>Directions</Text>
                  </TouchableOpacity>
                  <PrimaryButton 
                    title={
                      isActiveTenant
                        ? 'Browsing Facility'
                        : isMember
                        ? 'Select Hospital'
                        : isPending
                        ? 'Approval Pending'
                        : actionHospitalId === hosp.id
                        ? 'Requesting...'
                        : 'Request Association'
                    } 
                    onPress={() => handleRequestOrSelect(hosp)} 
                    disabled={isActiveTenant || isPending || actionHospitalId === hosp.id}
                    fullWidth={false}
                    style={styles.bookBtn}
                  />
                </View>
              </Card>
            );
          }}
        />
      )}

      <ConfirmationModal
        visible={popupConfig.visible}
        type={popupConfig.type}
        title={popupConfig.title}
        message={popupConfig.message}
        onConfirm={closePopup}
        onClose={closePopup}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 44,
    ...typography.bodyMedium,
    color: colors.text,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  hospitalCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  headerInfo: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  hospitalName: {
    ...typography.h4,
    color: colors.text,
    marginBottom: 2,
  },
  hospitalType: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B', // amber
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    gap: 2,
  },
  ratingText: {
    ...typography.caption,
    color: '#FFF',
    fontWeight: '700',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  addressText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  distanceText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    fontWeight: '600',
  },
  insuranceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    backgroundColor: colors.successBackground,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
    gap: 4,
  },
  insuranceText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },
  divider: {
    marginVertical: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  actionBtnText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  bookBtn: {
    height: 36,
    paddingHorizontal: spacing.lg,
  },
});
