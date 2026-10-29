import { useState, useCallback, useRef, useEffect } from 'react';

export interface InfinitePaginationResult<T> {
  items: T[];
  total?: number;
  hasMore?: boolean;
}

export interface UseInfiniteListOptions<T> {
  fetchPage: (page: number, limit: number) => Promise<InfinitePaginationResult<T>>;
  limit?: number;
  initialPage?: number;
  autoFetch?: boolean;
}

export function useInfiniteList<T>({
  fetchPage,
  limit = 15,
  initialPage = 1,
  autoFetch = true,
}: UseInfiniteListOptions<T>) {
  const [data, setData] = useState<T[]>([]);
  const [page, setPage] = useState<number>(initialPage);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(autoFetch);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  // Guard flags against repeated triggers and concurrent calls
  const isFetchingRef = useRef(false);
  const pageRef = useRef(initialPage);
  const hasMoreRef = useRef(true);

  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const loadInitial = useCallback(
    async (showLoadingState = true) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      setError(null);
      setLoadMoreError(null);

      if (showLoadingState) {
        setIsLoadingInitial(true);
      }

      try {
        const result = await fetchPage(initialPage, limit);
        const fetchedItems = result.items || [];
        setData(fetchedItems);
        setPage(initialPage);

        const moreAvailable =
          typeof result.hasMore === 'boolean'
            ? result.hasMore
            : typeof result.total === 'number'
            ? fetchedItems.length < result.total
            : fetchedItems.length >= limit;

        setHasMore(moreAvailable);
        hasMoreRef.current = moreAvailable;
      } catch (err: any) {
        setError(err.message || 'Failed to load records.');
      } finally {
        setIsLoadingInitial(false);
        setIsRefreshing(false);
        isFetchingRef.current = false;
      }
    },
    [fetchPage, initialPage, limit]
  );

  const loadMore = useCallback(async () => {
    if (
      isFetchingRef.current ||
      !hasMoreRef.current ||
      isLoadingInitial ||
      isLoadingMore ||
      isRefreshing
    ) {
      return;
    }

    isFetchingRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    const nextPage = pageRef.current + 1;

    try {
      const result = await fetchPage(nextPage, limit);
      const newItems = result.items || [];

      setData((prev) => {
        // De-duplicate items based on 'id' if items have an id property
        const existingIds = new Set(
          prev.map((item: any) => (item && item.id ? String(item.id) : null)).filter(Boolean)
        );

        const filtered = newItems.filter((item: any) => {
          if (item && item.id) {
            return !existingIds.has(String(item.id));
          }
          return true;
        });

        return [...prev, ...filtered];
      });

      setPage(nextPage);

      const moreAvailable =
        typeof result.hasMore === 'boolean'
          ? result.hasMore
          : typeof result.total === 'number'
          ? data.length + newItems.length < result.total
          : newItems.length >= limit;

      setHasMore(moreAvailable);
      hasMoreRef.current = moreAvailable;
    } catch (err: any) {
      setLoadMoreError(err.message || 'Failed to load more records.');
    } finally {
      setIsLoadingMore(false);
      isFetchingRef.current = false;
    }
  }, [fetchPage, limit, isLoadingInitial, isLoadingMore, isRefreshing, data.length]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadInitial(false);
  }, [loadInitial]);

  const reset = useCallback(async () => {
    setData([]);
    setPage(initialPage);
    setHasMore(true);
    hasMoreRef.current = true;
    await loadInitial(true);
  }, [initialPage, loadInitial]);

  useEffect(() => {
    if (autoFetch) {
      loadInitial(true);
    }
  }, [loadInitial, autoFetch]);

  return {
    data,
    setData,
    isLoadingInitial,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreError,
    loadMore,
    refresh,
    reset,
    retryLoadMore: loadMore,
  };
}
