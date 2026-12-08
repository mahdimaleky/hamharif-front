'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import {
  useActiveSubscriptionQuery,
  useSubscribeMutation,
  useSubscriptionPlansQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useTournamentsQuery } from '@/hooks/queries/usePlayerMatchQueries';
import { useGamesQuery, useMyVenuesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { toEnglishDigits } from '@/lib/utils';
import { eventService, tournamentService } from '@/services';
import type {
  EventCategoryEnum,
  TournamentFormatEnum,
  TournamentParticipantTypeEnum,
} from '@/types';

export function useVenueOwnerEventsPage() {
  const queryClient = useQueryClient();
  const { activeVenueId, switchVenue, availableRoles } = useWorkspace();
  const canManageVenues = availableRoles.includes('VENUE_OWNER');
  const myVenuesQuery = useMyVenuesQuery({ page: 0, size: 20 }, canManageVenues);
  const myVenues = useMemo(() => myVenuesQuery.data?.content ?? [], [myVenuesQuery.data]);

  const effectiveVenueId = useMemo(() => {
    if (activeVenueId && myVenues.some((v) => v.id === activeVenueId)) {
      return activeVenueId;
    }
    return myVenues[0]?.id ?? activeVenueId ?? '';
  }, [activeVenueId, myVenues]);

  const gamesQuery = useGamesQuery();
  const tournamentsQuery = useTournamentsQuery({
    venueId: effectiveVenueId || undefined,
    page: 0,
    size: 15,
  });
  const venueEventsQuery = useQuery({
    queryKey: ['venue-management', effectiveVenueId, 'events'],
    queryFn: () => eventService.getVenueEvents(effectiveVenueId, { page: 0, size: 15 }),
    enabled: Boolean(effectiveVenueId),
  });
  const venuePlansQuery = useSubscriptionPlansQuery('VENUE');
  const activeVenueSubQuery = useActiveSubscriptionQuery('VENUE', effectiveVenueId || undefined);

  // Create Tournament State (V06)
  const [trnTitle, setTrnTitle] = useState('');
  const [trnGameId, setTrnGameId] = useState('');
  const [trnFormat, setTrnFormat] = useState<TournamentFormatEnum>('SINGLE_ELIMINATION');
  const [trnParticipantType, setTrnParticipantType] =
    useState<TournamentParticipantTypeEnum>('SOLO');
  const [trnMaxParticipants, setTrnMaxParticipants] = useState('16');
  const [trnEntryFeeToman, setTrnEntryFeeToman] = useState('50000');
  const [trnPrizePoolToman, setTrnPrizePoolToman] = useState('1000000');
  const [trnStartLocal, setTrnStartLocal] = useState('');

  // Create Spectator Event State (V07)
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategoryEnum>('ESPORTS_TOURNAMENT');
  const [evtStartLocal, setEvtStartLocal] = useState('');
  const [evtEndLocal, setEvtEndLocal] = useState('');
  const [evtCapacity, setEvtCapacity] = useState('50');
  const [evtTierName, setEvtTierName] = useState('جایگاه عادی سالن');
  const [evtTierPriceToman, setEvtTierPriceToman] = useState('120000');

  const createTournamentMutation = useDomainMutation({
    mutationFn: () => {
      const startIso = trnStartLocal
        ? new Date(trnStartLocal).toISOString()
        : new Date(Date.now() + 86400000).toISOString();
      return tournamentService.createVenueTournament(effectiveVenueId, {
        title: trnTitle.trim(),
        gameId: trnGameId,
        format: trnFormat,
        participantType: trnParticipantType,
        maxParticipants: Math.max(4, Number(toEnglishDigits(trnMaxParticipants)) || 16),
        startTime: startIso,
        entryFeeIrr: Math.round((Number(toEnglishDigits(trnEntryFeeToman)) || 0) * 10),
        prizePoolIrr: Math.round((Number(toEnglishDigits(trnPrizePoolToman)) || 0) * 10),
      });
    },
    successMessage: 'تورنمنت سالن با موفقیت ایجاد شد.',
    onSuccess: () => {
      setTrnTitle('');
      void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });

  const generateBracketMutation = useDomainMutation({
    mutationFn: (tournamentId: string) =>
      tournamentService.generateVenueBracket(effectiveVenueId, tournamentId),
    successMessage: 'سیدبندی و براکت زنده تورنمنت تولید شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });

  const cancelTournamentMutation = useDomainMutation({
    mutationFn: (tournamentId: string) =>
      tournamentService.cancelVenueTournament(effectiveVenueId, tournamentId, 'لغو توسط برگزارکننده'),
    successMessage: 'تورنمنت لغو شد و ورودی‌ها به کیف پول شرکت‌کنندگان بازگردانده می‌شود.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });

  const createEventMutation = useDomainMutation({
    mutationFn: () => {
      const now = Date.now();
      const startIso = evtStartLocal
        ? new Date(evtStartLocal).toISOString()
        : new Date(now + 2 * 86400000).toISOString();
      const endIso = evtEndLocal
        ? new Date(evtEndLocal).toISOString()
        : new Date(now + 2 * 86400000 + 3 * 3600000).toISOString();
      const cap = Math.max(5, Number(toEnglishDigits(evtCapacity)) || 50);
      return eventService.createVenueEvent(effectiveVenueId, {
        title: evtTitle.trim(),
        category: evtCategory,
        eventStartAt: startIso,
        eventEndAt: endIso,
        salesStartAt: new Date(now).toISOString(),
        salesEndAt: startIso,
        totalSpectatorCapacity: cap,
        maxTicketsPerUser: 4,
        tiers: [
          {
            name: evtTierName.trim() || 'جایگاه اصلی',
            priceIrr: Math.round((Number(toEnglishDigits(evtTierPriceToman)) || 50000) * 10),
            capacity: cap,
          },
        ],
      });
    },
    successMessage: 'رویداد تماشاگران ایجاد شد.',
    onSuccess: () => {
      setEvtTitle('');
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'events'],
      });
    },
  });

  const publishEventMutation = useDomainMutation({
    mutationFn: (eventId: string) => eventService.publishVenueEvent(effectiveVenueId, eventId),
    successMessage: 'فروش بلیت رویداد منتشر و فعال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'events'],
      });
    },
  });

  const cancelEventMutation = useDomainMutation({
    mutationFn: (eventId: string) =>
      eventService.cancelVenueEvent(effectiveVenueId, eventId, {
        cancellationReason: 'لغو رویداد توسط مالک مجموعه',
      }),
    successMessage: 'رویداد لغو شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'events'],
      });
    },
  });

  const subscribeMutation = useSubscribeMutation();

  const handleCreateTournament = useCallback(async () => {
    if (!effectiveVenueId || !trnTitle.trim() || !trnGameId) return;
    await createTournamentMutation.mutateAsync();
  }, [createTournamentMutation, effectiveVenueId, trnGameId, trnTitle]);

  const handleCreateEvent = useCallback(async () => {
    if (!effectiveVenueId || !evtTitle.trim()) return;
    await createEventMutation.mutateAsync();
  }, [createEventMutation, effectiveVenueId, evtTitle]);

  const handleSubscribeVenue = useCallback(
    async (planId: string) => {
      if (!effectiveVenueId) return;
      await subscribeMutation.mutateAsync({
        targetType: 'VENUE',
        targetId: effectiveVenueId,
        planId,
        autoRenew: true,
      });
    },
    [effectiveVenueId, subscribeMutation],
  );

  return {
    myVenues,
    effectiveVenueId,
    switchVenue,
    games: gamesQuery.data ?? [],
    tournaments: tournamentsQuery.data?.content ?? [],
    venueEvents: venueEventsQuery.data?.content ?? [],
    venuePlans: venuePlansQuery.data ?? [],
    activeVenueSubscription: activeVenueSubQuery.data ?? null,
    isLoading: tournamentsQuery.isLoading || venueEventsQuery.isLoading,
    // Tournament fields
    trnTitle,
    setTrnTitle,
    trnGameId,
    setTrnGameId,
    trnFormat,
    setTrnFormat,
    trnParticipantType,
    setTrnParticipantType,
    trnMaxParticipants,
    setTrnMaxParticipants,
    trnEntryFeeToman,
    setTrnEntryFeeToman,
    trnPrizePoolToman,
    setTrnPrizePoolToman,
    trnStartLocal,
    setTrnStartLocal,
    createTrnPending: createTournamentMutation.isPending,
    bracketPending: generateBracketMutation.isPending || cancelTournamentMutation.isPending,
    handleCreateTournament,
    handleGenerateBracket: (id: string) => generateBracketMutation.mutate(id),
    handleCancelTournament: (id: string) => cancelTournamentMutation.mutate(id),
    // Event fields
    evtTitle,
    setEvtTitle,
    evtCategory,
    setEvtCategory,
    evtStartLocal,
    setEvtStartLocal,
    evtEndLocal,
    setEvtEndLocal,
    evtCapacity,
    setEvtCapacity,
    evtTierName,
    setEvtTierName,
    evtTierPriceToman,
    setEvtTierPriceToman,
    createEvtPending: createEventMutation.isPending,
    publishEvtPending: publishEventMutation.isPending || cancelEventMutation.isPending,
    handleCreateEvent,
    handlePublishEvent: (id: string) => publishEventMutation.mutate(id),
    handleCancelEvent: (id: string) => cancelEventMutation.mutate(id),
    subscribePending: subscribeMutation.isPending,
    handleSubscribeVenue,
  };
}

