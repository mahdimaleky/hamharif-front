'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { PRIVATE_ROUTE_PREFIXES, ROUTES } from '@/constants';
import { useLogoutMutation, usePlayerAvatarQuery } from '@/hooks/queries/useAuthQueries';
import { useUnreadNotificationsCountQuery } from '@/hooks/queries/useNotificationSupportQueries';
import { useChatSocket } from '@/hooks/shared/useChatSocket';
import { unregisterStoredPushTokenOnLogout } from '@/hooks/shared/usePushNotifications';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { useToast } from '@/providers/ToastProvider';
import { useAuthSessionStore } from '@/stores/auth-session';
import { getDefaultRouteForUser, useWorkspaceStore } from '@/stores/workspace';
import type { WorkspaceRole } from '@/types';

const PRIVATE_PLAYER_PREFIXES = PRIVATE_ROUTE_PREFIXES.filter(
  (prefix) =>
    prefix !== ROUTES.LOGIN &&
    prefix !== ROUTES.VERIFY &&
    prefix !== ROUTES.ONBOARDING &&
    prefix !== ROUTES.GUARDIAN_HOME &&
    prefix !== ROUTES.OPERATOR_HOME &&
    prefix !== ROUTES.VENUE_OWNER_HOME &&
    prefix !== ROUTES.SELLER_HOME &&
    prefix !== ROUTES.ADMIN_HOME &&
    prefix !== ROUTES.NOTIFICATIONS &&
    prefix !== ROUTES.CHAT &&
    prefix !== ROUTES.OFFLINE,
);

export function useShellNavigation() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);
  const toggleMobileMenu = useCallback(() => setIsMobileMenuOpen((prev) => !prev), []);

  const isRouteActive = useCallback(
    (href: string, activeNavHref?: string) => {
      if (activeNavHref) {
        return href === activeNavHref;
      }
      if (href === ROUTES.LANDING || href === ROUTES.PLAYER_HOME || href === ROUTES.ADMIN_HOME) {
        return pathname === href;
      }
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname],
  );

  return {
    pathname,
    isMobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
    toggleMobileMenu,
    isRouteActive,
  };
}

export function useConsoleAccessGuard(explicitRequiredRole?: WorkspaceRole) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthSessionStore((s) => s.isHydrated);
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const workspace = useWorkspace();

  const inferredRole: WorkspaceRole | undefined =
    explicitRequiredRole ??
    (pathname.startsWith(ROUTES.ADMIN_HOME)
      ? 'ADMIN'
      : pathname.startsWith(ROUTES.VENUE_OWNER_HOME)
        ? 'VENUE_OWNER'
        : pathname.startsWith(ROUTES.SELLER_HOME)
          ? 'SELLER'
          : pathname.startsWith(ROUTES.OPERATOR_HOME)
            ? 'OPERATOR'
            : undefined);

  useEffect(() => {
    if (!isHydrated) return;
    if (!accessToken) {
      const target = `${ROUTES.LOGIN}?next=${encodeURIComponent(pathname)}`;
      router.replace(target);
    }
  }, [accessToken, isHydrated, pathname, router]);

  if (!isHydrated || !accessToken) {
    return {
      isChecking: true,
      isAuthorized: false,
      requiredRole: inferredRole,
      fallbackRoute: ROUTES.LOGIN,
    };
  }

  const isAuthorized = !inferredRole || workspace.availableRoles.includes(inferredRole);

  return {
    isChecking: false,
    isAuthorized,
    requiredRole: inferredRole,
    fallbackRoute: getDefaultRouteForUser(user),
  };
}

/**
 * Guards private player & guardian routes so unauthenticated visitors or
 * management-only roles (e.g. ADMIN) are cleanly routed instead of getting 401/403s.
 */
export function usePlayerAccessGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthSessionStore((s) => s.isHydrated);
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const workspace = useWorkspace();

  const isGuardianRoute = pathname.startsWith(ROUTES.GUARDIAN_HOME);
  const isPrivatePlayerRoute =
    isGuardianRoute ||
    PRIVATE_PLAYER_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );

  const canAccessPlayerArea =
    workspace.availableRoles.includes('PLAYER') ||
    (isGuardianRoute && workspace.availableRoles.includes('GUARDIAN'));

  useEffect(() => {
    if (!isPrivatePlayerRoute || !isHydrated) return;
    if (!accessToken) {
      router.replace(`${ROUTES.LOGIN}?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!canAccessPlayerArea) {
      router.replace(getDefaultRouteForUser(user));
    }
  }, [accessToken, canAccessPlayerArea, isHydrated, isPrivatePlayerRoute, pathname, router, user]);

  if (!isPrivatePlayerRoute) {
    return { isChecking: false, isBlocked: false };
  }
  if (!isHydrated || !accessToken || !canAccessPlayerArea) {
    return { isChecking: true, isBlocked: true };
  }
  return { isChecking: false, isBlocked: false };
}

export type AdaptiveShellKind =
  | 'LANDING'
  | 'PLAYER'
  | 'OPERATOR'
  | 'CONSOLE_ADMIN'
  | 'CONSOLE_VENUE'
  | 'CONSOLE_SELLER';

/**
 * Selects the matching shell for shared pages (/support, /notifications, /chat)
 * so an Admin, Operator, Venue Owner, Seller, or public guest never falls into PlayerShell unexpectedly.
 */
export function useWorkspaceShellContext(requireAuth = false) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthSessionStore((s) => s.isHydrated);
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const workspace = useWorkspace();

  const isAuthenticated = Boolean(accessToken);

  useEffect(() => {
    if (!requireAuth || !isHydrated) return;
    if (!accessToken) {
      router.replace(`${ROUTES.LOGIN}?next=${encodeURIComponent(pathname)}`);
    }
  }, [accessToken, isHydrated, pathname, requireAuth, router]);

  if (requireAuth && (!isHydrated || !accessToken)) {
    return {
      isChecking: true,
      isAuthenticated: false,
      shellKind: 'PLAYER' as AdaptiveShellKind,
      activeRole: workspace.activeRole,
    };
  }

  if (!isAuthenticated) {
    return {
      isChecking: false,
      isAuthenticated: false,
      shellKind: 'LANDING' as AdaptiveShellKind,
      activeRole: workspace.activeRole,
    };
  }

  let shellKind: AdaptiveShellKind = 'PLAYER';
  if (workspace.activeRole === 'ADMIN') shellKind = 'CONSOLE_ADMIN';
  else if (workspace.activeRole === 'VENUE_OWNER') shellKind = 'CONSOLE_VENUE';
  else if (workspace.activeRole === 'SELLER') shellKind = 'CONSOLE_SELLER';
  else if (workspace.activeRole === 'OPERATOR') shellKind = 'OPERATOR';

  return {
    isChecking: false,
    isAuthenticated: true,
    shellKind,
    activeRole: workspace.activeRole,
  };
}

export function useTopBarState() {
  const router = useRouter();
  const { showToast } = useToast();
  const user = useAuthSessionStore((s) => s.user);
  const profileExtras = useAuthSessionStore((s) => s.profileExtras);
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const workspace = useWorkspace();
  const resetWorkspace = useWorkspaceStore((s) => s.resetWorkspace);
  const unreadNotifQuery = useUnreadNotificationsCountQuery(Boolean(accessToken));
  const [liveUnreadChatCount, setLiveUnreadChatCount] = useState(0);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  const avatarQuery = usePlayerAvatarQuery(user?.id, Boolean(accessToken));

  useChatSocket({
    onUnreadCount: setLiveUnreadChatCount,
  });

  const logoutMutation = useLogoutMutation();
  const handleLogout = useCallback(async () => {
    try {
      await unregisterStoredPushTokenOnLogout();
      await logoutMutation.mutateAsync();
    } catch {
      // Ignore API errors on logout; local session still cleared in onSettled
    } finally {
      resetWorkspace();
      showToast('با موفقیت از حساب کاربری خارج شدید.', { variant: 'info' });
      router.replace(ROUTES.LOGIN);
    }
  }, [logoutMutation, resetWorkspace, router, showToast]);

  const avatarUrl = avatarLoadFailed
    ? '/images/avatar-cyber.png'
    : avatarQuery.data?.url ||
    profileExtras.avatarUrl ||
    '/images/avatar-cyber.png';

  return {
    isAuthenticated: Boolean(accessToken),
    user,
    avatarUrl,
    handleAvatarError: () => setAvatarLoadFailed(true),
    activeRoleLabel: workspace.activeRoleLabel,
    activeCityName: workspace.activeCityName,
    activeVenue: workspace.activeVenue,
    managedVenues: workspace.managedVenues,
    availableRoles: workspace.availableRoles,
    unreadNotificationsCount: unreadNotifQuery.data?.unreadCount ?? 0,
    unreadChatCount: liveUnreadChatCount,
    switchWorkspace: workspace.switchWorkspace,
    switchVenue: workspace.switchVenue,
    isLoggingOut: logoutMutation.isPending,
    handleLogout,
  };
}
