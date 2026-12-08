'use client';

import { useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useAdsQuery,
  useAuthMeQuery,
  usePlayerAvatarQuery,
} from '@/hooks/queries/useAuthQueries';
import { useLoyaltyQuestsQuery } from '@/hooks/queries/useBillingLoyaltyQueries';
import { useWalletQuery } from '@/hooks/queries/useBillingLoyaltyQueries';
import { useMyPassportQuery, useTournamentsQuery } from '@/hooks/queries/usePlayerMatchQueries';
import { useProductsQuery, useStoresQuery } from '@/hooks/queries/useEventStoreQueries';
import {
  useMyBookingsQuery,
  useRecommendedSlotsQuery,
  useVenuesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { useCountdown } from '@/hooks/shared/useCountdown';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { useAuthSessionStore } from '@/stores/auth-session';

export interface HomeActionTile {
  title: string;
  href: string;
  imageUrl: string;
}

const QUICK_ACTION_TILES: HomeActionTile[] = [
  { title: 'رزرو سانس', href: ROUTES.VENUES, imageUrl: '/images/venue-gaming.png' },
  { title: 'لابی دنگی', href: ROUTES.LOBBY, imageUrl: '/images/venue-futsal.png' },
  { title: 'آنلاین ۱v۱', href: ROUTES.COMPETE, imageUrl: '/images/shop-gear.png' },
  { title: 'تورنمنت', href: ROUTES.COMPETE, imageUrl: '/images/trophy-compete.png' },
  { title: 'فروشگاه', href: ROUTES.SHOP, imageUrl: '/images/shop-gear.png' },
  { title: 'پاداش‌ها', href: ROUTES.MISSIONS, imageUrl: '/images/trophy-compete.png' },
];

export function usePlayerHomePage() {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const storedUser = useAuthSessionStore((s) => s.user);
  const profileExtras = useAuthSessionStore((s) => s.profileExtras);
  const workspace = useWorkspace();
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  const isAuthenticated = Boolean(accessToken);
  const isPlayerWorkspace = isAuthenticated && workspace.availableRoles.includes('PLAYER');

  const meQuery = useAuthMeQuery(isAuthenticated);
  const passportQuery = useMyPassportQuery(isPlayerWorkspace);
  const walletQuery = useWalletQuery(isPlayerWorkspace);
  const heldBookingsQuery = useMyBookingsQuery({ status: 'HELD', page: 0, size: 1 }, isPlayerWorkspace);
  const questsQuery = useLoyaltyQuestsQuery(isPlayerWorkspace);
  const venuesQuery = useVenuesQuery({
    cityId: workspace.activeCityId ?? undefined,
    page: 0,
    size: 4,
  });
  const recommendedSlotsQuery = useRecommendedSlotsQuery(
    {
      cityId: workspace.activeCityId ?? undefined,
      maxResults: 4,
    },
    isPlayerWorkspace,
  );
  const tournamentsQuery = useTournamentsQuery({ page: 0, size: 3 });
  const storesQuery = useStoresQuery({ page: 0, size: 8 });
  const productsQuery = useProductsQuery({ page: 0, size: 8 });
  const bannerQuery = useAdsQuery(
    'PLAYER_DASHBOARD_BANNER',
    workspace.activeCityId ?? undefined,
  );

  const user = meQuery.data ?? storedUser;

  const avatarQuery = usePlayerAvatarQuery(user?.id, isAuthenticated);

  const avatarUrl = avatarLoadFailed
    ? '/images/avatar-cyber.png'
    : avatarQuery.data?.url ||
    profileExtras.avatarUrl ||
    '/images/avatar-cyber.png';

  const activeHold = heldBookingsQuery.data?.content?.[0] ?? null;

  // Approximate 10m hold window from booking createdAt if holdExpiresAt isn't in summary
  const holdExpiryIso = useMemo(() => {
    if (!activeHold?.createdAt) return null;
    const createdMs = Date.parse(activeHold.createdAt);
    if (Number.isNaN(createdMs)) return null;
    return new Date(createdMs + 10 * 60 * 1000).toISOString();
  }, [activeHold]);

  const holdCountdown = useCountdown(holdExpiryIso);

  const todayQuest = useMemo(() => {
    const quests = questsQuery.data ?? [];
    return quests.find((q) => !q.isClaimed) ?? quests[0] ?? null;
  }, [questsQuery.data]);

  const isLoading =
    isAuthenticated &&
    passportQuery.isLoading &&
    venuesQuery.isLoading &&
    walletQuery.isLoading;

  return {
    isAuthenticated,
    isLoading,
    user,
    avatarUrl,
    handleAvatarError: () => setAvatarLoadFailed(true),
    passport: passportQuery.data ?? null,
    wallet: walletQuery.data ?? null,
    activeHold: holdCountdown.isExpired ? null : activeHold,
    holdSecondsLeft: holdCountdown.secondsLeft,
    todayQuest,
    quickTiles: QUICK_ACTION_TILES,
    nearbyVenues: venuesQuery.data?.content ?? [],
    recommendedSlots: recommendedSlotsQuery.data ?? [],
    tournaments: tournamentsQuery.data?.content ?? [],
    stores: storesQuery.data?.content ?? [],
    products: productsQuery.data?.content ?? [],
    heroBanner: bannerQuery.data?.[0] ?? null,
    activeRoleLabel: workspace.activeRoleLabel,
    availableRoles: workspace.availableRoles,
    activeCityName: workspace.activeCityName,
  };
}

