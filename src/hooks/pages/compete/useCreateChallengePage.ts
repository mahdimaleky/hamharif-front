'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useCreateCasualChallengeMutation,
  useCreateChallengeMutation,
  useMyTeamsQuery,
  useTauntsQuery,
} from '@/hooks/queries/usePlayerMatchQueries';
import {
  useGamesQuery,
  useVenueByIdQuery,
  useVenueResourcesQuery,
  useVenuesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { formatJalali, resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { ApiClientError } from '@/services/api-client';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { MatchFormatEnum, MatchTypeEnum } from '@/types';

export type ChallengeMode = 'CASUAL_ONLINE' | 'OFFICIAL_VENUE';

/**
 * M18 & X18 — ساخت چالش آنلاین دوستانه و چالش رسمی حضوری
 */
export function useCreateChallengePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const initialOpponentId = searchParams.get('opponentId') ?? '';
  const initialOpponentName = searchParams.get('opponentName') ?? '';
  const initialMode: ChallengeMode =
    searchParams.get('mode') === 'venue' ? 'OFFICIAL_VENUE' : 'CASUAL_ONLINE';

  const [mode, setMode] = useState<ChallengeMode>(initialMode);
  const [defenderUserId, setDefenderUserId] = useState(initialOpponentId);
  const [defenderUsername, setDefenderUsername] = useState('');
  const [selectedGameId, setSelectedGameId] = useState('');
  const [matchFormat, setMatchFormat] = useState<MatchFormatEnum>('SOLO_1V1');
  const [selectedVenueId, setSelectedVenueId] = useState('');
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [selectedTeam1Id, setSelectedTeam1Id] = useState('');
  const [selectedTauntId, setSelectedTauntId] = useState('');
  const [notes, setNotes] = useState('');
  const [showQuotaModal, setShowQuotaModal] = useState(false);

  const dateSlotOptions = useMemo(() => {
    const items: Array<{ startIso: string; endIso: string; label: string }> = [];
    const now = new Date();
    for (let hourOffset = 2; hourOffset <= 8; hourOffset += 2) {
      const start = new Date(now.getTime() + hourOffset * 3_600_000);
      start.setMinutes(0, 0, 0);
      const end = new Date(start.getTime() + 3_600_000);
      items.push({
        startIso: start.toISOString(),
        endIso: end.toISOString(),
        label: `${formatJalali(start.toISOString(), 'dd MMMM')} • ${formatJalali(start.toISOString(), 'HH:mm')} تا ${formatJalali(end.toISOString(), 'HH:mm')}`,
      });
    }
    return items;
  }, []);

  const [selectedSlotStartIso, setSelectedSlotStartIso] = useState(dateSlotOptions[0]!.startIso);

  const gamesQuery = useGamesQuery();
  const venuesQuery = useVenuesQuery({ page: 0, size: 20 });
  const venueDetailQuery = useVenueByIdQuery(selectedVenueId || undefined);
  const venueResourcesQuery = useVenueResourcesQuery(selectedVenueId || undefined);
  const tauntsQuery = useTauntsQuery();
  const myTeamsQuery = useMyTeamsQuery(Boolean(accessToken));

  const createCasualMutation = useCreateCasualChallengeMutation();
  const createOfficialMutation = useCreateChallengeMutation();

  const venues = useMemo(() => venuesQuery.data?.content ?? [], [venuesQuery.data]);
  const venueResources =
    venueResourcesQuery.data && venueResourcesQuery.data.length > 0
      ? venueResourcesQuery.data
      : (venueDetailQuery.data?.resources ?? []);

  const handleSelectVenue = useCallback((venueId: string) => {
    setSelectedVenueId(venueId);
    setSelectedResourceId('');
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!accessToken) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(`${ROUTES.COMPETE}/challenge`)}`);
      return;
    }

    if (mode === 'CASUAL_ONLINE') {
      if (!defenderUserId.trim() || !selectedGameId) {
        showToast('شناسه حریف و بازی الزامی است.', { variant: 'warning' });
        return;
      }

      try {
        const match = await createCasualMutation.mutateAsync({
          defenderUserId: defenderUserId.trim(),
          gameId: selectedGameId,
          matchFormat,
          challengerTeamId: selectedTeam1Id || undefined,
          notes: notes.trim() || undefined,
        });
        router.push(`${ROUTES.COMPETE}/matches/${match.id}`);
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
      return;
    }

    // Official In-Venue Challenge (X18)
    if (!selectedVenueId || (!defenderUserId.trim() && !defenderUsername.trim())) {
      showToast('انتخاب مجموعه و مشخصات حریف الزامی است.', { variant: 'warning' });
      return;
    }

    const slot =
      dateSlotOptions.find((s) => s.startIso === selectedSlotStartIso) ?? dateSlotOptions[0]!;
    const matchType: MatchTypeEnum =
      matchFormat === 'TEAM_VS_TEAM' ? 'COMPETITIVE_1V1' : 'COMPETITIVE_1V1';

    const match = await createOfficialMutation.mutateAsync({
      defenderUserId: defenderUserId.trim() || undefined,
      defenderUsername: defenderUsername.trim() || undefined,
      venueId: selectedVenueId,
      resourceId: selectedResourceId || undefined,
      gameId: selectedGameId || undefined,
      matchType,
      matchFormat,
      team1Id: selectedTeam1Id || undefined,
      scheduledStartTime: slot.startIso,
      scheduledEndTime: slot.endIso,
      selectedTauntDialogId: selectedTauntId || undefined,
    });
    router.push(`${ROUTES.COMPETE}/matches/${match.id}`);
  }, [
    accessToken,
    createCasualMutation,
    createOfficialMutation,
    dateSlotOptions,
    defenderUserId,
    defenderUsername,
    matchFormat,
    mode,
    notes,
    router,
    selectedGameId,
    selectedResourceId,
    selectedSlotStartIso,
    selectedTauntId,
    selectedTeam1Id,
    selectedVenueId,
    showToast,
  ]);

  return {
    mode,
    setMode,
    opponentDisplayName: initialOpponentName,
    defenderUserId,
    setDefenderUserId,
    defenderUsername,
    setDefenderUsername,
    games: gamesQuery.data ?? [],
    selectedGameId,
    setSelectedGameId,
    matchFormat,
    setMatchFormat,
    venues,
    selectedVenueId,
    handleSelectVenue,
    venueResources,
    selectedResourceId,
    setSelectedResourceId,
    myTeams: myTeamsQuery.data ?? [],
    selectedTeam1Id,
    setSelectedTeam1Id,
    taunts: tauntsQuery.data ?? [],
    selectedTauntId,
    setSelectedTauntId,
    dateSlotOptions,
    selectedSlotStartIso,
    setSelectedSlotStartIso,
    notes,
    setNotes,
    isSubmitting: createCasualMutation.isPending || createOfficialMutation.isPending,
    handleSubmit,
    showQuotaModal,
    setShowQuotaModal,
  };
}

