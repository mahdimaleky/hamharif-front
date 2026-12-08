'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { ROUTES } from '@/constants';
import { useProductBySlugQuery } from '@/hooks/queries/useEventStoreQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { ProductResponse } from '@/types';

export function useProductDetailPage(slug: string, initialProduct?: ProductResponse | null) {
  const router = useRouter();
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isEscrowModalOpen, setIsEscrowModalOpen] = useState(false);

  const productQuery = useProductBySlugQuery(slug);
  const product = productQuery.data ?? initialProduct ?? null;

  const openEscrowCheckout = useCallback(() => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    setIsEscrowModalOpen(true);
  }, [isAuthenticated, router]);

  const closeEscrowCheckout = useCallback(() => {
    setIsEscrowModalOpen(false);
  }, []);

  return {
    product,
    isLoading: productQuery.isLoading && !initialProduct,
    isAuthenticated,
    activeImageIndex,
    setActiveImageIndex,
    isEscrowModalOpen,
    openEscrowCheckout,
    closeEscrowCheckout,
  };
}

