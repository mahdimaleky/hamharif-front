'use client';

import { useCallback, useState } from 'react';

import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@/constants';

export function usePagination(initialPage = DEFAULT_PAGE, initialSize = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(initialPage);
  const [size, setSize] = useState(initialSize);

  const nextPage = useCallback(() => setPage((p) => p + 1), []);
  const prevPage = useCallback(() => setPage((p) => Math.max(0, p - 1)), []);
  const resetPage = useCallback(() => setPage(DEFAULT_PAGE), []);

  const changeSize = useCallback((nextSize: number) => {
    setSize(nextSize);
    setPage(DEFAULT_PAGE);
  }, []);

  return {
    page,
    size,
    setPage,
    setSize: changeSize,
    nextPage,
    prevPage,
    resetPage,
  };
}

