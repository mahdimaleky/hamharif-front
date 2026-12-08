'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { apiGet, registerAuthRedirectHandler } from '@/services/api-client';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { UserSummaryResponse } from '@/types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const isHydrated = useAuthSessionStore((s) => s.isHydrated);
  const setUser = useAuthSessionStore((s) => s.setUser);

  useEffect(() => {
    return registerAuthRedirectHandler((targetPath) => {
      router.replace(targetPath);
    });
  }, [router]);

  useEffect(() => {
    if (!isHydrated || !accessToken) return;

    let cancelled = false;
    apiGet<UserSummaryResponse>('/auth/me', { allowAnonymousFallback: true })
      .then((me) => {
        if (!cancelled && me) {
          setUser(me);
        }
      })
      .catch(() => {
        // Silent failure if offline; 401 refresh handled by apiClient interceptor
      });

    return () => {
      cancelled = true;
    };
  }, [isHydrated, accessToken, setUser]);

  return <>{children}</>;
}
