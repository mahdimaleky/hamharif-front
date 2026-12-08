'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { ROUTES } from '@/constants';
import { usePwaInstall } from '@/hooks/shared/usePwaInstall';

export function useOfflinePage() {
  const router = useRouter();
  const pwa = usePwaInstall();

  const handleRetry = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.onLine) {
      router.refresh();
      router.push(ROUTES.LANDING);
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, [router]);

  return {
    ...pwa,
    handleRetry,
  };
}

