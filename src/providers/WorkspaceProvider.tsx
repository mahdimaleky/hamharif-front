'use client';

import { useEffect, type ReactNode } from 'react';

import { useAuthSessionStore } from '@/stores/auth-session';
import { useWorkspaceStore } from '@/stores/workspace';

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const user = useAuthSessionStore((s) => s.user);
  const isAuthHydrated = useAuthSessionStore((s) => s.isHydrated);
  const isWorkspaceHydrated = useWorkspaceStore((s) => s.isHydrated);
  const syncFromUser = useWorkspaceStore((s) => s.syncFromUser);

  useEffect(() => {
    if (!isAuthHydrated || !isWorkspaceHydrated) return;
    syncFromUser(user);
  }, [isAuthHydrated, isWorkspaceHydrated, user, syncFromUser]);

  return <>{children}</>;
}

