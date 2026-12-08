import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { ROUTES } from '@/constants';
import type { UserSummaryResponse, WorkspaceRole } from '@/types';

export interface WorkspaceState {
  activeRole: WorkspaceRole;
  activeVenueId: string | null;
  activeStoreId: string | null;
  activeCityId: string | null;
  activeCityName: string;
  hasStoreOwnership: boolean;
  lastSyncedUserId: string | null;
  isHydrated: boolean;

  setActiveRole: (role: WorkspaceRole) => void;
  setActiveVenueId: (venueId: string | null) => void;
  setActiveStoreId: (storeId: string | null) => void;
  setActiveCity: (cityId: string | null, cityName: string) => void;
  setHasStoreOwnership: (hasStore: boolean) => void;
  syncFromUser: (user: UserSummaryResponse | null) => void;
  resetWorkspace: () => void;
  setHydrated: (hydrated: boolean) => void;
}

const DEFAULT_CITY_NAME = 'تهران';

function hasRole(user: UserSummaryResponse | null, expected: string): boolean {
  if (!user?.role) return false;
  const r = String(user.role).toUpperCase();
  return r === expected || r === `ROLE_${expected}`;
}

export function isManagementUser(user: UserSummaryResponse | null): boolean {
  if (!user) return false;
  return (
    hasRole(user, 'ADMIN') ||
    hasRole(user, 'VENUE_OWNER') ||
    hasRole(user, 'VENUE_OPERATOR') ||
    Boolean(user.venueOperator)
  );
}

export function getPrimaryWorkspaceForUser(user: UserSummaryResponse | null): WorkspaceRole {
  if (!user) return 'PLAYER';
  if (hasRole(user, 'ADMIN')) return 'ADMIN';
  if (hasRole(user, 'VENUE_OWNER')) return 'VENUE_OWNER';
  if (
    hasRole(user, 'VENUE_OPERATOR') ||
    user.venueOperator ||
    (user.managedVenues && user.managedVenues.length > 0)
  ) {
    return 'OPERATOR';
  }
  if (hasRole(user, 'GUARDIAN')) return 'GUARDIAN';
  return 'PLAYER';
}

export function getDefaultRouteForUser(user: UserSummaryResponse | null): string {
  const role = getPrimaryWorkspaceForUser(user);
  switch (role) {
    case 'ADMIN':
      return ROUTES.ADMIN_HOME;
    case 'VENUE_OWNER':
      return ROUTES.VENUE_OWNER_HOME;
    case 'OPERATOR':
      return ROUTES.OPERATOR_HOME;
    case 'GUARDIAN':
      return ROUTES.GUARDIAN_HOME;
    case 'SELLER':
      return ROUTES.SELLER_HOME;
    default:
      return ROUTES.PLAYER_HOME;
  }
}

export function deriveAvailableWorkspaces(
  user: UserSummaryResponse | null,
  hasStoreOwnership = false,
): WorkspaceRole[] {
  if (!user) return ['PLAYER'];

  // ROLE_ADMIN manages the entire platform strictly via ADMIN console
  if (hasRole(user, 'ADMIN')) {
    return ['ADMIN'];
  }

  const roles = new Set<WorkspaceRole>();

  if (hasRole(user, 'VENUE_OWNER')) {
    roles.add('VENUE_OWNER');
    roles.add('OPERATOR');
  }

  if (
    hasRole(user, 'VENUE_OPERATOR') ||
    user.venueOperator ||
    (user.managedVenues && user.managedVenues.length > 0)
  ) {
    roles.add('OPERATOR');
  }

  if (hasRole(user, 'GUARDIAN')) {
    roles.add('GUARDIAN');
    roles.add('PLAYER');
  }

  if (hasRole(user, 'PLAYER') || roles.size === 0) {
    roles.add('PLAYER');
  }

  if (hasStoreOwnership) {
    roles.add('SELLER');
  }

  return Array.from(roles);
}

const PLAYER_ONLY_PREFIXES = [
  ROUTES.PLAYER_HOME,
  ROUTES.BOOKINGS,
  ROUTES.CHECKOUT,
  ROUTES.LOBBY,
  ROUTES.WALLET,
  ROUTES.PROFILE,
  ROUTES.MISSIONS,
  ROUTES.ONBOARDING,
] as const;

export function resolveSafeNextRoute(
  user: UserSummaryResponse | null,
  nextUrl: string | null | undefined,
  hasStoreOwnership = false,
): string {
  const defaultRoute = getDefaultRouteForUser(user);
  if (!nextUrl || !nextUrl.startsWith('/') || nextUrl.startsWith('//')) {
    return defaultRoute;
  }

  const available = deriveAvailableWorkspaces(user, hasStoreOwnership);

  if (nextUrl.startsWith(ROUTES.ADMIN_HOME) && !available.includes('ADMIN')) {
    return defaultRoute;
  }
  if (nextUrl.startsWith(ROUTES.VENUE_OWNER_HOME) && !available.includes('VENUE_OWNER')) {
    return defaultRoute;
  }
  if (nextUrl.startsWith(ROUTES.OPERATOR_HOME) && !available.includes('OPERATOR')) {
    return defaultRoute;
  }
  if (nextUrl.startsWith(ROUTES.SELLER_HOME) && !available.includes('SELLER')) {
    return defaultRoute;
  }
  if (
    PLAYER_ONLY_PREFIXES.some((prefix) => nextUrl.startsWith(prefix)) &&
    !available.includes('PLAYER')
  ) {
    return defaultRoute;
  }

  return nextUrl;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      activeRole: 'PLAYER',
      activeVenueId: null,
      activeStoreId: null,
      activeCityId: null,
      activeCityName: DEFAULT_CITY_NAME,
      hasStoreOwnership: false,
      lastSyncedUserId: null,
      isHydrated: false,

      setActiveRole: (activeRole) => set({ activeRole }),
      setActiveVenueId: (activeVenueId) => set({ activeVenueId }),
      setActiveStoreId: (activeStoreId) => set({ activeStoreId }),
      setActiveCity: (activeCityId, activeCityName) => set({ activeCityId, activeCityName }),
      setHasStoreOwnership: (hasStoreOwnership) => set({ hasStoreOwnership }),

      syncFromUser: (user) => {
        if (!user) {
          set({
            activeRole: 'PLAYER',
            activeVenueId: null,
            activeStoreId: null,
            lastSyncedUserId: null,
          });
          return;
        }
        const available = deriveAvailableWorkspaces(user, get().hasStoreOwnership);
        const primaryRole = getPrimaryWorkspaceForUser(user);
        const isNewUserSession = get().lastSyncedUserId !== user.id;
        const currentRole = get().activeRole;

        const nextRole = isNewUserSession
          ? primaryRole
          : available.includes(currentRole)
            ? currentRole
            : primaryRole;

        const managed = user.managedVenues ?? [];
        const currentVenueId = get().activeVenueId;
        const hasCurrentVenue = managed.some((v) => v.venueId === currentVenueId);
        const nextVenueId = hasCurrentVenue
          ? currentVenueId
          : managed[0]?.venueId ??
            (hasRole(user, 'VENUE_OWNER') && !isNewUserSession ? currentVenueId : null);

        set({
          activeRole: nextRole,
          activeVenueId: nextVenueId,
          lastSyncedUserId: user.id,
        });
      },

      resetWorkspace: () =>
        set({
          activeRole: 'PLAYER',
          activeVenueId: null,
          activeStoreId: null,
          hasStoreOwnership: false,
          lastSyncedUserId: null,
        }),
      setHydrated: (isHydrated) => set({ isHydrated }),
    }),
    {
      name: 'hh-workspace',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeRole: state.activeRole,
        activeVenueId: state.activeVenueId,
        activeStoreId: state.activeStoreId,
        activeCityId: state.activeCityId,
        activeCityName: state.activeCityName,
        hasStoreOwnership: state.hasStoreOwnership,
        lastSyncedUserId: state.lastSyncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

