'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useOperatorMatchCheckInMutation,
  useOperatorRefereeQueueQuery,
  useOperatorStartMatchMutation,
  useSubmitOfficialScoreMutation,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import type { MatchStatusEnum } from '@/types';

export function useOperatorRefereePage() {
  const { activeVenueId, activeVenue, managedVenues } = useWorkspace();

  const [statusFilter, setStatusFilter] = useState<MatchStatusEnum | 'ALL'>('ALL');
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [scoreSide1, setScoreSide1] = useState('0');
  const [scoreSide2, setScoreSide2] = useState('0');
  const [winningSideIndex, setWinningSideIndex] = useState<number>(1);
  const [refereeNotes, setRefereeNotes] = useState('');

  const queueQuery = useOperatorRefereeQueueQuery(activeVenueId || undefined, {
    page: 0,
    size: 25,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });

  const checkInPlayerMutation = useOperatorMatchCheckInMutation();
  const startMatchMutation = useOperatorStartMatchMutation();
  const submitScoreMutation = useSubmitOfficialScoreMutation();

  const matches = useMemo(() => queueQuery.data?.content ?? [], [queueQuery.data]);
  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? null,
    [matches, selectedMatchId],
  );

  const handleCheckInPlayer = useCallback(
    async (matchId: string, playerId: string) => {
      await checkInPlayerMutation.mutateAsync({ matchId, playerId });
    },
    [checkInPlayerMutation],
  );

  const handleStartMatch = useCallback(
    async (matchId: string) => {
      await startMatchMutation.mutateAsync(matchId);
    },
    [startMatchMutation],
  );

  const handleSubmitOfficialScore = useCallback(async () => {
    if (!selectedMatch) return;
    await submitScoreMutation.mutateAsync({
      id: selectedMatch.id,
      payload: {
        scoreSide1: Number(scoreSide1) || 0,
        scoreSide2: Number(scoreSide2) || 0,
        winningSideIndex,
        refereeNotes: refereeNotes.trim() || undefined,
      },
    });
    setSelectedMatchId('');
    setRefereeNotes('');
  }, [refereeNotes, scoreSide1, scoreSide2, selectedMatch, submitScoreMutation, winningSideIndex]);

  return {
    activeVenueId,
    activeVenue,
    managedVenues,
    statusFilter,
    setStatusFilter,
    matches,
    selectedMatch,
    setSelectedMatchId,
    scoreSide1,
    setScoreSide1,
    scoreSide2,
    setScoreSide2,
    winningSideIndex,
    setWinningSideIndex,
    refereeNotes,
    setRefereeNotes,
    isLoading: queueQuery.isLoading,
    checkInPending: checkInPlayerMutation.isPending,
    startPending: startMatchMutation.isPending,
    submitPending: submitScoreMutation.isPending,
    handleCheckInPlayer,
    handleStartMatch,
    handleSubmitOfficialScore,
  };
}

