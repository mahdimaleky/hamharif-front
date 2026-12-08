'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { ROUTES } from '@/constants';
import { useMyVenuesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { deriveAvailableWorkspaces, useAuthSessionStore, useWorkspaceStore } from '@/stores';
import type { OperatorVenueDto, WorkspaceRole } from '@/types';

const WORKSPACE_ROUTE_MAP: Record<WorkspaceRole, string> = {
  PLAYER: ROUTES.PLAYER_HOME,
  GUARDIAN: ROUTES.GUARDIAN_HOME,
  OPERATOR: ROUTES.OPERATOR_HOME,
  VENUE_OWNER: ROUTES.VENUE_OWNER_HOME,
  SELLER: ROUTES.SELLER_HOME,
  ADMIN: ROUTES.ADMIN_HOME,
};

export const WORKSPACE_LABELS: Record<WorkspaceRole, string> = {
  PLAYER: 'بازیکن',
  GUARDIAN: 'والد / سرپرست',
  OPERATOR: 'اپراتور شعبه',
  VENUE_OWNER: 'مالک مجموعه',
  SELLER: 'فروشنده فروشگاه',
  ADMIN: 'مدیر کل',
};

export function useWorkspace() {
  const router = useRouter();
  const user = useAuthSessionStore((s) => s.user);
  const {
    activeRole,
    activeVenueId,
    activeStoreId,
    activeCityId,
    activeCityName,
    hasStoreOwnership,
    setActiveRole,
    setActiveVenueId,
    setActiveStoreId,
    setActiveCity,
  } = useWorkspaceStore();

  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const availableRoles = useMemo(
    () => deriveAvailableWorkspaces(user, hasStoreOwnership),
    [user, hasStoreOwnership],
  );

  const shouldFetchOwnedVenues = Boolean(
    accessToken && availableRoles.includes('VENUE_OWNER') && (user?.managedVenues?.length ?? 0) === 0,
  );
  const myVenuesQuery = useMyVenuesQuery({ page: 0, size: 20 }, shouldFetchOwnedVenues);

  const managedVenues: OperatorVenueDto[] = useMemo(() => {
    if (user?.managedVenues && user.managedVenues.length > 0) {
      return user.managedVenues;
    }
    if (shouldFetchOwnedVenues && myVenuesQuery.data?.content?.length) {
      return myVenuesQuery.data.content.map((v) => ({
        venueId: v.id,
        venueName: v.name,
        operatorRole: 'VENUE_OWNER',
        permissions: ['ALL'],
      }));
    }
    return [];
  }, [myVenuesQuery.data, shouldFetchOwnedVenues, user?.managedVenues]);

  useEffect(() => {
    if (!activeVenueId && managedVenues.length > 0) {
      setActiveVenueId(managedVenues[0]!.venueId);
    }
  }, [activeVenueId, managedVenues, setActiveVenueId]);

  const activeVenue = useMemo(
    () => managedVenues.find((v) => v.venueId === activeVenueId) ?? managedVenues[0] ?? null,
    [managedVenues, activeVenueId],
  );

  const switchWorkspace = useCallback(
    (role: WorkspaceRole, options?: { navigate?: boolean }) => {
      if (!availableRoles.includes(role)) return;
      setActiveRole(role);
      if (options?.navigate !== false) {
        router.push(WORKSPACE_ROUTE_MAP[role]);
      }
    },
    [availableRoles, router, setActiveRole],
  );

  const switchVenue = useCallback(
    (venueId: string) => {
      setActiveVenueId(venueId);
    },
    [setActiveVenueId],
  );

  return {
    activeRole,
    activeRoleLabel: WORKSPACE_LABELS[activeRole],
    availableRoles,
    managedVenues,
    activeVenue,
    activeVenueId: activeVenue?.venueId ?? activeVenueId,
    activeStoreId,
    activeCityId,
    activeCityName,
    setActiveStoreId,
    setActiveCity,
    switchWorkspace,
    switchVenue,
  };
}

