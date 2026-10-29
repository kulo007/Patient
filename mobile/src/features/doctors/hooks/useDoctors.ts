import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Doctor, mockDoctorsList, ConsultationType } from '../mocks/doctors.mock';
import { doctorApi } from '@/api/doctor.api';
import { specialtyApi } from '@/api/specialty.api';
import { useHospitalStore } from '@/store/hospital.store';
import { useAuthStore } from '@/store/auth.store';

const PAGE_SIZE = 15;

export const useDoctors = (initialQuery = '', initialSpecialty: string | null = null) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(initialSpecialty);
  const [selectedType, setSelectedType] = useState<ConsultationType | 'ALL'>('ALL');
  const [rawDoctors, setRawDoctors] = useState<Doctor[]>([]);
  const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const isFetchingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);

  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const activeHospital = useHospitalStore((s) => s.activeHospital);
  const isMockDataEnabled = useAuthStore((s) => s.isMockDataEnabled);

  const fetchDoctorsBatch = useCallback(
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
        const res = await doctorApi.getDoctors(
          searchQuery || undefined,
          selectedSpecialty || undefined,
          activeHospital?.hospitalId,
          pageToFetch,
          PAGE_SIZE
        );

        const newItems = res.data || [];
        const total = res.total ?? newItems.length;
        const moreAvailable = res.hasMore ?? (pageToFetch * PAGE_SIZE < total);

        if (pageToFetch === 1) {
          setRawDoctors(newItems);
        } else {
          setRawDoctors((prev) => {
            const existingIds = new Set(prev.map((d) => d.id));
            const fresh = newItems.filter((d) => !existingIds.has(d.id));
            return [...prev, ...fresh];
          });
        }

        setPage(pageToFetch);
        setHasMore(moreAvailable);
        hasMoreRef.current = moreAvailable;
      } catch (err: any) {
        if (pageToFetch === 1) {
          if (!isMockDataEnabled && activeHospital?.hospitalId) {
            setError(err.message || 'Failed to fetch doctors.');
            setRawDoctors([]);
          } else {
            const fallback = mockDoctorsList.slice(0, PAGE_SIZE);
            setRawDoctors(fallback);
            setHasMore(PAGE_SIZE < mockDoctorsList.length);
          }
        } else {
          setLoadMoreError(err.message || 'Failed to load more doctors.');
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
        isFetchingRef.current = false;
      }
    },
    [searchQuery, selectedSpecialty, activeHospital?.hospitalId, isMockDataEnabled]
  );

  const loadMore = useCallback(() => {
    if (isFetchingRef.current || !hasMoreRef.current || isLoading || isLoadingMore || isRefreshing) {
      return;
    }
    fetchDoctorsBatch(pageRef.current + 1);
  }, [fetchDoctorsBatch, isLoading, isLoadingMore, isRefreshing]);

  const refetch = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchDoctorsBatch(1, false);
  }, [fetchDoctorsBatch]);

  const refresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    hasMoreRef.current = true;
    return fetchDoctorsBatch(1, true);
  }, [fetchDoctorsBatch]);

  // Fetch specialties once on mount or when activeHospital changes
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (activeHospital?.hospitalId && activeHospital.status === 'ACTIVE') {
        try {
          const res = await specialtyApi.list(activeHospital.hospitalId);
          const names = (res.data?.items || []).map((s) => s.name);
          if (mounted && names.length > 0) {
            setAvailableSpecialties(names);
          }
        } catch {
          // Fall back to default
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [activeHospital]);

  // Reset and fetch initial batch when search query or specialty changes
  useEffect(() => {
    refetch();
  }, [searchQuery, selectedSpecialty, refetch]);

  const filteredDoctors = useMemo(() => {
    return rawDoctors.filter((doc) => {
      const matchesType =
        selectedType === 'ALL' ||
        doc.consultationType === 'BOTH' ||
        doc.consultationType === selectedType;

      return matchesType;
    });
  }, [rawDoctors, selectedType]);

  const getDoctorById = (id: string): Doctor | undefined => {
    return rawDoctors.find((d) => d.id === id) || mockDoctorsList.find((d) => d.id === id);
  };

  return {
    doctors: filteredDoctors,
    searchQuery,
    setSearchQuery,
    selectedSpecialty,
    setSelectedSpecialty,
    selectedType,
    setSelectedType,
    availableSpecialties: availableSpecialties.length > 0 ? availableSpecialties : undefined,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreError,
    refetch,
    refresh,
    loadMore,
    getDoctorById,
  };
};
