import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  RecordCategory,
  HealthVital,
  HealthRecordItem,
  mockHealthVitals,
  mockHealthRecords,
} from '../mocks/vault.mock';
import { healthRecordApi } from '@/api/health-record.api';
import { useAuthStore } from '@/store/auth.store';

const PAGE_SIZE = 15;

export const useHealthVault = () => {
  const { isMockDataEnabled } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState<RecordCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [records, setRecords] = useState<HealthRecordItem[]>([]);
  const [vitals, setVitals] = useState<HealthVital[]>(isMockDataEnabled ? mockHealthVitals : []);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const isFetchingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);

  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const fetchRecordsAndVitalsBatch = useCallback(
    async (pageToFetch: number, isRefresh = false) => {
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
        const promises: [Promise<any>, Promise<any>?] = [
          healthRecordApi.getRecords(pageToFetch, PAGE_SIZE),
        ];
        if (pageToFetch === 1) {
          promises.push(healthRecordApi.getVitals());
        }

        const [recordsRes, vitalsRes] = await Promise.allSettled(promises);

        if (recordsRes.status === 'fulfilled') {
          const res = recordsRes.value;
          const newItems = res.data || [];
          const total = res.total ?? newItems.length;
          const moreAvailable = res.hasMore ?? (pageToFetch * PAGE_SIZE < total);

          if (pageToFetch === 1) {
            setRecords(newItems);
          } else {
            setRecords((prev) => {
              const existingIds = new Set(prev.map((r) => r.id));
              const fresh = newItems.filter((r: HealthRecordItem) => !existingIds.has(r.id));
              return [...prev, ...fresh];
            });
          }

          setPage(pageToFetch);
          setHasMore(moreAvailable);
          hasMoreRef.current = moreAvailable;
        }

        if (vitalsRes && vitalsRes.status === 'fulfilled' && vitalsRes.value?.success && vitalsRes.value.data?.length > 0) {
          setVitals(vitalsRes.value.data);
        } else if (pageToFetch === 1 && vitals.length === 0) {
          setVitals(isMockDataEnabled ? mockHealthVitals : []);
        }
      } catch (err: any) {
        if (pageToFetch === 1) {
          if (err.message === 'Network Error' || !err.response) {
            setError('Network unavailable. Showing cached records.');
          } else {
            setError(err.message || 'Failed to load health records.');
          }
          const fallback = mockHealthRecords.slice(0, PAGE_SIZE);
          setRecords(fallback);
          setHasMore(PAGE_SIZE < mockHealthRecords.length);
        } else {
          setLoadMoreError(err.message || 'Failed to load more records.');
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
        isFetchingRef.current = false;
      }
    },
    [isMockDataEnabled, vitals.length]
  );

  const loadMore = useCallback(() => {
    if (isFetchingRef.current || !hasMoreRef.current || isLoading || isLoadingMore || isRefreshing) {
      return;
    }
    fetchRecordsAndVitalsBatch(pageRef.current + 1);
  }, [fetchRecordsAndVitalsBatch, isLoading, isLoadingMore, isRefreshing]);

  const refetch = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchRecordsAndVitalsBatch(1, false);
  }, [fetchRecordsAndVitalsBatch]);

  const refresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchRecordsAndVitalsBatch(1, true);
  }, [fetchRecordsAndVitalsBatch]);

  useEffect(() => {
    fetchRecordsAndVitalsBatch(1, false);
  }, [fetchRecordsAndVitalsBatch]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesCategory =
        selectedCategory === 'ALL' || rec.category === selectedCategory;

      const matchesQuery =
        searchQuery.trim() === '' ||
        rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.hospitalName.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesQuery;
    });
  }, [records, selectedCategory, searchQuery]);

  return {
    vitals,
    records: filteredRecords,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreError,
    loadMore,
    refetch,
    refresh,
  };
};

export default useHealthVault;
