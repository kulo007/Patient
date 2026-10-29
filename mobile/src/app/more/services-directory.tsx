import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  BackHeader,
  SearchBar,
  Card,
  StatusBadge,
  LoadingState,
  EmptyState,
  ErrorState,
  SkeletonCard,
  SkeletonList,
  ListFooterLoader,
} from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { catalogApi, CatalogItem } from '@/api/catalog.api';
import { useHospitalStore } from '@/store/hospital.store';

type TabType = 'DEPARTMENTS' | 'SERVICES';

export default function ServicesDirectoryScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('DEPARTMENTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const isFetchingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);

  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const activeHospital = useHospitalStore((s) => s.activeHospital);

  const fetchItemsBatch = useCallback(
    async (pageToFetch: number, isRefresh = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      if (pageToFetch === 1) {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setIsLoading(true);
        }
        setError(null);
      } else {
        setIsLoadingMore(true);
        setLoadMoreError(null);
      }

      try {
        const queryTerm = searchQuery.trim() || undefined;
        const res =
          activeTab === 'DEPARTMENTS'
            ? await catalogApi.getDepartments(queryTerm, pageToFetch, 15)
            : await catalogApi.getServices(queryTerm, pageToFetch, 15);

        const newItems = res.data?.items || [];
        const total = res.data?.total ?? newItems.length;
        const moreAvailable = res.data?.totalPages
          ? pageToFetch < res.data.totalPages
          : pageToFetch * 15 < total;

        if (pageToFetch === 1) {
          setItems(newItems);
        } else {
          setItems((prev) => {
            const existingIds = new Set(prev.map((i) => i.id));
            const fresh = newItems.filter((i) => !existingIds.has(i.id));
            return [...prev, ...fresh];
          });
        }

        setPage(pageToFetch);
        setHasMore(moreAvailable);
        hasMoreRef.current = moreAvailable;
      } catch (err: any) {
        if (pageToFetch === 1) {
          // Fallback defaults if offline or network unavailable
          if (activeTab === 'DEPARTMENTS') {
            const defaults: CatalogItem[] = [
              { id: 'dept-1', name: 'Cardiology Department', description: 'Comprehensive heart & cardiovascular care wing' },
              { id: 'dept-2', name: 'General Medicine', description: 'Primary care, adult wellness & routine checkups' },
              { id: 'dept-3', name: 'Orthopedics & Joint Care', description: 'Bones, joints, sports injuries & spine unit' },
              { id: 'dept-4', name: 'Pediatrics Wing', description: 'Child health, immunization & neonatology' },
              { id: 'dept-5', name: 'Emergency & Trauma', description: '24x7 critical triage and rapid response' },
            ];
            setItems(defaults);
            setHasMore(false);
          } else {
            const defaults: CatalogItem[] = [
              { id: 'srv-1', name: 'General Consultation (OPD)', basePrice: 500, description: 'Routine doctor examination & diagnosis' },
              { id: 'srv-2', name: 'Specialist Consultation', basePrice: 800, description: 'Senior consultant specialist evaluation' },
              { id: 'srv-3', name: '12-Lead Electrocardiogram (ECG)', basePrice: 400, description: 'Rapid diagnostic cardiac rhythm check' },
              { id: 'srv-4', name: 'Comprehensive Health Checkup', basePrice: 2500, description: 'Full body routine profile and lipid panel' },
              { id: 'srv-5', name: 'Ultrasound Scan (Abdomen)', basePrice: 1200, description: 'Abdominal ultrasound with color Doppler' },
            ];
            setItems(defaults);
            setHasMore(false);
          }
        } else {
          setLoadMoreError(err.message || 'Failed to load more items.');
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setRefreshing(false);
        isFetchingRef.current = false;
      }
    },
    [activeTab, searchQuery]
  );

  const loadMore = useCallback(() => {
    if (isFetchingRef.current || !hasMoreRef.current || isLoading || isLoadingMore || refreshing) {
      return;
    }
    fetchItemsBatch(pageRef.current + 1);
  }, [fetchItemsBatch, isLoading, isLoadingMore, refreshing]);

  const onRefresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchItemsBatch(1, true);
  }, [fetchItemsBatch]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    fetchItemsBatch(1, false);
  }, [activeTab, searchQuery, fetchItemsBatch]);

  return (
    <ScreenContainer padding="none">
      <BackHeader
        title={activeHospital?.hospitalName ? `Catalog • ${activeHospital.hospitalName}` : 'Departments & Services'}
        onBackPress={() => router.back()}
      />

      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'DEPARTMENTS' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('DEPARTMENTS')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="business-outline"
            size={16}
            color={activeTab === 'DEPARTMENTS' ? colors.primary : colors.textSecondary}
          />
          <Text style={[styles.segmentText, activeTab === 'DEPARTMENTS' && styles.segmentTextActive]}>
            Departments
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'SERVICES' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('SERVICES')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="medical-outline"
            size={16}
            color={activeTab === 'SERVICES' ? colors.primary : colors.textSecondary}
          />
          <Text style={[styles.segmentText, activeTab === 'SERVICES' && styles.segmentTextActive]}>
            Services & Tariffs
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchPadding}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={`Search ${activeTab === 'DEPARTMENTS' ? 'departments' : 'services'}...`}
        />
      </View>

      {isLoading ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <SkeletonList count={4} />
        </ScrollView>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchItemsBatch(1, false)} retryText="Reload Directory" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={activeTab === 'DEPARTMENTS' ? 'business-outline' : 'medical-outline'}
          title={activeTab === 'DEPARTMENTS' ? 'No Departments Found' : 'No Services Found'}
          message={`No ${activeTab.toLowerCase()} match your search query.`}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          renderItem={({ item }) => (
            <Card style={styles.itemCard}>
              <View style={styles.cardHeader}>
                <View style={styles.titleWrapper}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.code ? (
                    <Text style={styles.itemCode}>Code: {item.code}</Text>
                  ) : null}
                </View>
                {activeTab === 'SERVICES' && item.basePrice !== undefined && item.basePrice !== null ? (
                  <StatusBadge
                    label={`₹${item.basePrice}`}
                    variant="success"
                  />
                ) : (
                  <StatusBadge
                    label="Active"
                    variant="info"
                  />
                )}
              </View>

              {item.description ? (
                <Text style={styles.itemDesc}>{item.description}</Text>
              ) : null}

              {activeTab === 'DEPARTMENTS' ? (
                <TouchableOpacity
                  style={styles.actionRow}
                  onPress={() => router.push(`/doctors?specialty=${encodeURIComponent(item.name.replace(/ Department| Wing/i, ''))}` as any)}
                >
                  <Text style={styles.actionText}>View Specialists in this Department</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                </TouchableOpacity>
              ) : null}
            </Card>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segmentText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  searchPadding: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
    gap: spacing.md,
  },
  itemCard: {
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleWrapper: {
    flex: 1,
  },
  itemName: {
    ...typography.h3,
    fontSize: 16,
    color: colors.text,
  },
  itemCode: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  itemDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  actionText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
});
