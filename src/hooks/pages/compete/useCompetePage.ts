'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { DOMAIN_DEFAULTS, ROUTES } from '@/constants';
import { useActiveSubscriptionQuery } from '@/hooks/queries/useBillingLoyaltyQueries';
import {
  useAcceptChallengeMutation,
  useMatchmakingOpponentsQuery,
  useMyMatchesQuery,
  useRejectChallengeMutation,
  useTournamentsQuery,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { ApiClientError } from '@/services/api-client';
import { matchService } from '@/services/match.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { MatchFormatEnum, PagedResponse, TournamentSummaryResponse } from '@/types';

export type CompeteModeTab = 'ONLINE' | 'VENUE' | 'TEAM';
export type CompeteListTab = 'HISTORY' | 'OUTGOING';

/**
 * M17 — میدان رقابت
 */
export function useCompetePage(initialTournaments?: PagedResponse<TournamentSummaryResponse>) {
  const router = useRouter();
  const { showToast } = useToast();
  const workspace = useWorkspace();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = Boolean(accessToken);

  const [modeTab, setModeTab] = useState<CompeteModeTab>('ONLINE');
  const [listTab, setListTab] = useState<CompeteListTab>('HISTORY');
  const [selectedGameId, setSelectedGameId] = useState('');
  const [searchOpponentsEnabled, setSearchOpponentsEnabled] = useState(false);
  const [matchCodeInput, setMatchCodeInput] = useState('');
  const [isLookingUpCode, setIsLookingUpCode] = useState(false);
  const [showQuotaModal, setShowQuotaModal] = useState(false);

  const gamesQuery = useGamesQuery();
  const activeSubQuery = useActiveSubscriptionQuery('PLAYER', user?.id);
  const myMatchesQuery = useMyMatchesQuery({ page: 0, size: 15 });
  const tournamentsQuery = useTournamentsQuery({ page: 0, size: 6 });

  const matchFormat: MatchFormatEnum = modeTab === 'TEAM' ? 'TEAM_VS_TEAM' : 'SOLO_1V1';
  const opponentsQuery = useMatchmakingOpponentsQuery(
    {
      gameId: selectedGameId || undefined,
      cityId: workspace.activeCityId ?? undefined,
      isOnlineOnly: modeTab === 'ONLINE',
      matchFormat,
      limit: 10,
    },
    isAuthenticated && searchOpponentsEnabled,
  );

  const acceptMutation = useAcceptChallengeMutation();
  const rejectMutation = useRejectChallengeMutation();

  const dailyOnlineUsed = activeSubQuery.data?.usageStats?.onlineMatchesToday ?? 0;
  const dailyOnlineLimit =
    activeSubQuery.data?.planFeatures?.maxOnlineMatchesPerDay ??
    DOMAIN_DEFAULTS.ONLINE_MATCH_DAILY_FREE_LIMIT;

  const myMatches = useMemo(() => myMatchesQuery.data?.content ?? [], [myMatchesQuery.data]);

  const incomingChallenges = useMemo(
    () =>
      myMatches.filter(
        (m) => m.status === 'CHALLENGED' || m.status === 'WAITING_FOR_PAYMENTS',
      ),
    [myMatches],
  );

  const filteredListMatches = useMemo(() => {
    if (listTab === 'OUTGOING') {
      return myMatches.filter((m) => m.status === 'CHALLENGED' || m.status === 'ACCEPTED');
    }
    return myMatches;
  }, [listTab, myMatches]);

  const handleFindOpponents = useCallback(() => {
    if (!isAuthenticated) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.COMPETE)}`);
      return;
    }
    setSearchOpponentsEnabled(true);
    void opponentsQuery.refetch();
  }, [isAuthenticated, opponentsQuery, router]);

  const handleAcceptChallenge = useCallback(
    async (matchId: string, isCasual: boolean) => {
      try {
        if (isCasual) {
          await matchService.acceptCasualMatch(matchId);
        } else {
          await acceptMutation.mutateAsync({ id: matchId });
        }
        router.push(`${ROUTES.COMPETE}/matches/${matchId}`);
      } catch (err) {
        if (
          err instanceof ApiClientError &&
          err.errorCode === 'error.subscription.daily_online_match_limit_reached'
        ) {
          setShowQuotaModal(true);
          return;
        }
        showToast(resolveErrorMessage(err), { variant: 'error' });
      }
    },
    [acceptMutation, router, showToast],
  );

  const handleRejectChallenge = useCallback(
    async (matchId: string) => {
      await rejectMutation.mutateAsync({ id: matchId });
    },
    [rejectMutation],
  );

  const handleLookupByCode = useCallback(async () => {
    const trimmed = matchCodeInput.trim();
    if (!trimmed) return;
    setIsLookingUpCode(true);
    try {
      const found = await matchService.getMatchByCode(trimmed);
      router.push(`${ROUTES.COMPETE}/matches/${found.id}`);
    } catch (err) {
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsLookingUpCode(false);
    }
  }, [matchCodeInput, router, showToast]);

  return {
    isAuthenticated,
    modeTab,
    setModeTab,
    listTab,
    setListTab,
    games: gamesQuery.data ?? [],
    selectedGameId,
    setSelectedGameId,
    activeCityName: workspace.activeCityName,
    dailyOnlineUsed,
    dailyOnlineLimit,
    opponents: opponentsQuery.data ?? [],
    isSearchingOpponents: opponentsQuery.isFetching,
    searchOpponentsEnabled,
    handleFindOpponents,
    incomingChallenges,
    filteredListMatches,
    tournaments: tournamentsQuery.data?.content ?? initialTournaments?.content ?? [],
    matchCodeInput,
    setMatchCodeInput,
    isLookingUpCode,
    handleLookupByCode,
    handleAcceptChallenge,
    handleRejectChallenge,
    showQuotaModal,
    setShowQuotaModal,
  };
}

