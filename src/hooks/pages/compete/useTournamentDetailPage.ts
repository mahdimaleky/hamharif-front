'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useMyTeamsQuery,
  useRegisterTournamentMutation,
  useTournamentBracketQuery,
  useTournamentDetailQuery,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { TournamentBracketResponse, TournamentResponse } from '@/types';

export type TournamentTab = 'DETAILS' | 'BRACKET' | 'RULES';

/**
 * M21 — تورنمنت‌ها و براکت زنده
 */
export function useTournamentDetailPage(
  id: string,
  initialTournament: TournamentResponse | null,
  initialBracket: TournamentBracketResponse | null,
) {
  const router = useRouter();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const [activeTab, setActiveTab] = useState<TournamentTab>('DETAILS');
  const [selectedTeamId, setSelectedTeamId] = useState('');

  const detailQuery = useTournamentDetailQuery(id);
  const bracketQuery = useTournamentBracketQuery(id);
  const myTeamsQuery = useMyTeamsQuery(Boolean(accessToken));
  const registerMutation = useRegisterTournamentMutation();

  const tournament = detailQuery.data ?? initialTournament;
  const bracket = bracketQuery.data ?? initialBracket;

  const rounds = useMemo(() => {
    const nodes = bracket?.nodes ?? [];
    const grouped = new Map<number, typeof nodes>();
    for (const node of nodes) {
      const list = grouped.get(node.roundNumber) ?? [];
      list.push(node);
      grouped.set(node.roundNumber, list);
    }
    return Array.from(grouped.entries()).sort(([a], [b]) => a - b);
  }, [bracket?.nodes]);

  const handleRegister = useCallback(async () => {
    if (!tournament) return;
    if (!accessToken) {
      router.push(
        `${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.TOURNAMENT_DETAIL(tournament.id))}`,
      );
      return;
    }

    await registerMutation.mutateAsync({
      id: tournament.id,
      payload:
        tournament.participantType === 'TEAM' && selectedTeamId
          ? { teamId: selectedTeamId }
          : undefined,
    });
  }, [accessToken, registerMutation, router, selectedTeamId, tournament]);

  return {
    tournament,
    bracket,
    rounds,
    activeTab,
    setActiveTab,
    myTeams: myTeamsQuery.data ?? [],
    selectedTeamId,
    setSelectedTeamId,
    isLoading: detailQuery.isLoading && !initialTournament,
    isRegistering: registerMutation.isPending,
    handleRegister,
  };
}

