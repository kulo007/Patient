import { useState, useMemo } from 'react';

/**
 * usePagination — generic client-side pagination hook.
 *
 * @param data       Full array of items to paginate
 * @param pageSize   Number of items per page (default: 10)
 */
export function usePagination<T>(data: T[], pageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  // Clamp page when data changes (e.g. search filter reduces total)
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, safePage, pageSize]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const nextPage = () => goToPage(safePage + 1);
  const prevPage = () => goToPage(safePage - 1);
  const resetPage = () => setCurrentPage(1);

  return {
    paginatedData,
    currentPage: safePage,
    totalPages,
    totalItems: data.length,
    pageSize,
    hasNext: safePage < totalPages,
    hasPrev: safePage > 1,
    goToPage,
    nextPage,
    prevPage,
    resetPage,
  };
}
