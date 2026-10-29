import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  AppHeader,
  Card,
  StatusBadge,
  EmptyState,
  ErrorState,
  IconButton,
  ConfirmationModal,
  VisitsSkeleton,
  ListFooterLoader,
} from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { appointmentApi } from '@/api/appointment.api';

const PAGE_SIZE = 15;

export default function VisitsScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('Patient schedule conflict');
  const [isCancelling, setIsCancelling] = useState(false);

  const isFetchingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);

  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const fetchVisitsBatch = useCallback(async (pageToFetch: number, isRefresh = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (pageToFetch === 1) {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
    } else {
      setIsLoadingMore(true);
      setLoadMoreError(null);
    }

    try {
      const response = await appointmentApi.getPatientAppointments('p1', pageToFetch, PAGE_SIZE);
      const newItems = response.data || [];
      const total = response.total ?? newItems.length;
      const moreAvailable = response.hasMore ?? (pageToFetch * PAGE_SIZE < total);

      if (pageToFetch === 1) {
        setVisits(newItems);
      } else {
        setVisits((prev) => {
          const existingIds = new Set(prev.map((v) => v.id));
          const fresh = newItems.filter((v) => !existingIds.has(v.id));
          return [...prev, ...fresh];
        });
      }

      setPage(pageToFetch);
      setHasMore(moreAvailable);
      hasMoreRef.current = moreAvailable;
    } catch (err: any) {
      if (pageToFetch === 1) {
        setError(err.message || 'Unable to load visits.');
      } else {
        setLoadMoreError(err.message || 'Failed to load more visits.');
      }
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      setIsRefreshing(false);
      isFetchingRef.current = false;
    }
  }, []);

  const loadMore = useCallback(() => {
    if (isFetchingRef.current || !hasMoreRef.current || isLoading || isLoadingMore || isRefreshing) {
      return;
    }
    fetchVisitsBatch(pageRef.current + 1);
  }, [fetchVisitsBatch, isLoading, isLoadingMore, isRefreshing]);

  const onRefresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchVisitsBatch(1, true);
  }, [fetchVisitsBatch]);

  const handleConfirmCancel = async () => {
    if (!appointmentToCancel) return;
    setIsCancelling(true);
    try {
      await appointmentApi.cancelAppointment(appointmentToCancel.id, cancelReason);
      setCancelModalVisible(false);
      setAppointmentToCancel(null);
      await fetchVisitsBatch(1, true);
    } catch (err: any) {
      setError(err.message || 'Failed to cancel appointment');
    } finally {
      setIsCancelling(false);
    }
  };

  useEffect(() => {
    fetchVisitsBatch(1, false);
  }, [fetchVisitsBatch]);

  const renderHeader = () => (
    <TouchableOpacity
      style={styles.findDoctorRow}
      onPress={() => router.push('/doctors' as any)}
      activeOpacity={0.75}
    >
      <View style={styles.findDoctorLeft}>
        <View style={styles.findDoctorIcon}>
          <Ionicons name="search-outline" size={20} color={colors.primary} />
        </View>
        <View>
          <Text style={styles.findDoctorTitle}>Find & Book a Doctor</Text>
          <Text style={styles.findDoctorSub}>
            In-clinic · Tele-consultation · Specialties
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScreenContainer padding="none">
      <AppHeader
        title="My Visits & Consultations"
        rightAction={
          <IconButton
            name="add-circle-outline"
            onPress={() => router.push('/doctors' as any)}
            size={24}
            color={colors.primary}
            backgroundColor={colors.primaryLight}
            accessibilityLabel="Find and book a doctor"
          />
        }
      />

      {isLoading ? (
        <View style={styles.content}>
          {renderHeader()}
          <VisitsSkeleton />
        </View>
      ) : error ? (
        <View style={styles.content}>
          {renderHeader()}
          <ErrorState message={error} onRetry={() => fetchVisitsBatch(1, false)} />
        </View>
      ) : visits.length === 0 ? (
        <View style={styles.content}>
          {renderHeader()}
          <EmptyState
            icon="calendar-outline"
            title="No Visits Found"
            message="You have no upcoming or past consultations scheduled."
          />
        </View>
      ) : (
        <FlatList
          data={visits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={
            <ListFooterLoader
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              error={loadMoreError}
              onRetry={loadMore}
            />
          }
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          renderItem={({ item }) => (
            <Card
              style={styles.card}
              onPress={() =>
                router.push(
                  item.type === 'queue'
                    ? (`/appointments/queue/${item.id}` as any)
                    : (`/appointments/boarding-pass/${item.id}` as any)
                )
              }
            >
              <View style={styles.cardHeader}>
                <StatusBadge label={item.time} variant={item.status || 'info'} />
                {item.rawStatus === 'SCHEDULED' ? (
                  <TouchableOpacity
                    onPress={() => {
                      setAppointmentToCancel(item);
                      setCancelModalVisible(true);
                    }}
                    style={styles.cancelLink}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.cancelLinkText}>Cancel Visit</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              <Text style={styles.title}>{item.doctorName}</Text>
              <Text style={styles.subtitle}>{item.department}</Text>
            </Card>
          )}
        />
      )}

      <ConfirmationModal
        visible={cancelModalVisible}
        title="Cancel Consultation"
        message={`Are you sure you want to cancel your visit with ${appointmentToCancel?.doctorName || 'the doctor'}? A cancellation record will be logged with the hospital.`}
        confirmText="Cancel Visit"
        cancelText="Keep Appointment"
        isDanger
        loading={isCancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          setCancelModalVisible(false);
          setAppointmentToCancel(null);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  findDoctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  findDoctorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  findDoctorIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  findDoctorTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  findDoctorSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  cancelLink: {
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.errorBackground,
    borderRadius: radius.sm,
  },
  cancelLinkText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xs,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
});
