'use client';

import { useEffect, type ReactNode } from 'react';

export function PwaProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch(() => {
        // Service worker registration may fail on non-HTTPS non-localhost origins
      });
  }, []);

  return <>{children}</>;
}

