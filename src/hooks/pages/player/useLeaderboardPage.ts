'use client';

import { useState } from 'react';

import { useLeaderboardQuery } from '@/hooks/queries/usePlayerMatchQueries';
import { useGamesQuery, useVenuesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import type {
  LeaderboardResponse,
  LeaderboardScopeEnum,
  RankingTypeEnum,
} from '@/types';

/**
 * M15 — جدول قهرمانان
 */
export function useLeaderboardPage(initialLeaderboard?: LeaderboardResponse | null) {
  const workspace = useWorkspace();

  const [scope, setScope] = useState<LeaderboardScopeEnum>('GLOBAL');
  const [rankingType, setRankingType] = useState<RankingTypeEnum>('OFFICIAL_ELO');
  const [selectedGameId, setSelectedGameId] = useState<string>('');
  const [selectedVenueId, setSelectedVenueId] = useState<string>('');
  const [limit, setLimit] = useState<number>(20);

  const gamesQuery = useGamesQuery();
  const venuesQuery = useVenuesQuery({ page: 0, size: 20 });

  const scopeEntityId =
    scope === 'CITY'
      ? (workspace.activeCityId ?? undefined)
      : scope === 'VENUE'
        ? selectedVenueId || undefined
        : undefined;

  const leaderboardQuery = useLeaderboardQuery({
    scope,
    rankingType,
    gameId: selectedGameId || undefined,
    scopeEntityId,
    limit,
  });

  const data = leaderboardQuery.data ?? initialLeaderboard ?? null;

  return {
    scope,
    setScope,
    rankingType,
    setRankingType,
    selectedGameId,
    setSelectedGameId,
    selectedVenueId,
    setSelectedVenueId,
    limit,
    setLimit,
    activeCityName: workspace.activeCityName,
    games: gamesQuery.data ?? [],
    venues: venuesQuery.data?.content ?? [],
    leaderboard: data,
    rankings: data?.rankings ?? [],
    podium: data?.podium ?? [],
    myRank: data?.myRank ?? null,
    isLoading: leaderboardQuery.isLoading && !initialLeaderboard,
  };
}

