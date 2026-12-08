'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { QUERY_KEYS, ROUTES } from '@/constants';
import {
  useLoyaltyRafflesQuery,
  useLoyaltyRewardsQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { resolveErrorMessage, toEnglishDigits } from '@/lib/utils';
import {
  billingService,
  eventService,
  loyaltyService,
  subscriptionService,
  tournamentService,
  venueService,
} from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import { deriveAvailableWorkspaces } from '@/stores/workspace';
import type {
  GameCategoryEnum,
  GameGenreEnum,
  QuestTargetTypeEnum,
  QuestTypeEnum,
  RewardTypeEnum,
  SubscriptionTargetEnum,
  SubscriptionTierEnum,
} from '@/types';

export type AdminFinanceTab = 'settlements' | 'catalog_loyalty' | 'events_leagues';

export function useAdminFinancePage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = Boolean(
    accessToken && user && deriveAvailableWorkspaces(user).includes('ADMIN'),
  );

  const rawTab = searchParams.get('tab');
  const activeTab: AdminFinanceTab =
    rawTab === 'catalog_loyalty' || rawTab === 'events_leagues' ? rawTab : 'settlements';

  const setActiveTab = useCallback(
    (tab: AdminFinanceTab) => {
      router.replace(`${pathname}?tab=${tab}`, { scroll: false });
    },
    [pathname, router],
  );

  // A06: Settlements Approval
  const [approvingSettlementId, setApprovingSettlementId] = useState<string | null>(null);
  const [payoutTrackingCode, setPayoutTrackingCode] = useState('');
  const [receiptAttachmentId, setReceiptAttachmentId] = useState<string | undefined>(undefined);
  const [rejectReason, setRejectReason] = useState('');

  // A07: Game, Quest, Raffle Forms
  const [gameTitle, setGameTitle] = useState('');
  const [gameTitleFa, setGameTitleFa] = useState('');
  const [gameCategory, setGameCategory] = useState<GameCategoryEnum>('DIGITAL_VIDEO_GAME');
  const [gameGenre, setGameGenre] = useState<GameGenreEnum>('SPORTS');

  const [questCode, setQuestCode] = useState('');
  const [questTitle, setQuestTitle] = useState('');
  const [questType, setQuestType] = useState<QuestTypeEnum>('DAILY');
  const [questTargetType, setQuestTargetType] = useState<QuestTargetTypeEnum>('MATCH_PLAY');
  const [questTargetCount, setQuestTargetCount] = useState('3');
  const [questRewardPoints, setQuestRewardPoints] = useState('100');

  const [raffleTitle, setRaffleTitle] = useState('');
  const [rafflePrize, setRafflePrize] = useState('');
  const [raffleCost, setRaffleCost] = useState('50');

  // A07: Reward & Subscription Plan Forms
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardPointsCost, setRewardPointsCost] = useState('200');
  const [rewardType, setRewardType] = useState<RewardTypeEnum>('DISCOUNT_VOUCHER');

  const [planName, setPlanName] = useState('');
  const [planCode, setPlanCode] = useState('');
  const [planTarget, setPlanTarget] = useState<SubscriptionTargetEnum>('PLAYER');
  const [planTier, setPlanTier] = useState<SubscriptionTierEnum>('PRO');
  const [planPriceToman, setPlanPriceToman] = useState('199000');

  // A08: Star League Admin Tournament
  const [starTitle, setStarTitle] = useState('');
  const [starGameId, setStarGameId] = useState('');
  const [starPrizeToman, setStarPrizeToman] = useState('5000000');

  const adminTournamentsQuery = useQuery({
    queryKey: ['admin', 'tournaments'],
    queryFn: () => tournamentService.listTournaments({ page: 0, size: 15 }),
    enabled: isAuthenticated,
  });

  const settlementsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_SETTLEMENTS({ page: 0, size: 20 }),
    queryFn: () => billingService.getAdminSettlements({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  const gamesQuery = useGamesQuery();
  const rafflesQuery = useLoyaltyRafflesQuery();
  const rewardsQuery = useLoyaltyRewardsQuery();
  const adminEventsQuery = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: () => eventService.getAdminEvents({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  const attachmentUpload = useAttachmentUpload();

  const approveSettlementMutation = useDomainMutation({
    mutationFn: () =>
      billingService.approveAdminSettlement(approvingSettlementId!, {
        payoutTrackingCode: payoutTrackingCode.trim(),
        payoutReceiptAttachmentId: receiptAttachmentId,
      }),
    successMessage: 'تسویه تایید و کد پیگیری بانکی ثبت شد.',
    onSuccess: () => {
      setApprovingSettlementId(null);
      setPayoutTrackingCode('');
      setReceiptAttachmentId(undefined);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'billing', 'settlements'] });
    },
  });

  const rejectSettlementMutation = useDomainMutation({
    mutationFn: (id: string) =>
      billingService.rejectAdminSettlement(id, {
        rejectionReason: rejectReason.trim() || 'مغایرت در اطلاعات شبا',
      }),
    successMessage: 'درخواست تسویه رد شد و موجودی آزاد گردید.',
    onSuccess: () => {
      setRejectReason('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'billing', 'settlements'] });
    },
  });

  const createGameMutation = useDomainMutation({
    mutationFn: () =>
      venueService.createAdminGame({
        title: gameTitle.trim(),
        titleFa: gameTitleFa.trim() || undefined,
        category: gameCategory,
        genre: gameGenre,
      }),
    successMessage: 'بازی جدید به کاتالوگ رسمی پلتفرم اضافه شد.',
    onSuccess: () => {
      setGameTitle('');
      setGameTitleFa('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GAMES });
    },
  });

  const createQuestMutation = useDomainMutation({
    mutationFn: () =>
      loyaltyService.createAdminQuest({
        code: questCode.trim().toUpperCase(),
        title: questTitle.trim(),
        questType,
        targetType: questTargetType,
        targetCount: Math.max(1, Number(toEnglishDigits(questTargetCount)) || 1),
        rewardPoints: Math.max(10, Number(toEnglishDigits(questRewardPoints)) || 50),
        rewardXp: 50,
      }),
    successMessage: 'مأموریت جدید ایجاد شد.',
    onSuccess: () => {
      setQuestCode('');
      setQuestTitle('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_QUESTS });
    },
  });

  const createRaffleMutation = useDomainMutation({
    mutationFn: () => {
      const now = Date.now();
      return loyaltyService.createAdminRaffle({
        title: raffleTitle.trim(),
        prizeDescription: rafflePrize.trim(),
        ticketPointsCost: Math.max(10, Number(toEnglishDigits(raffleCost)) || 50),
        maxTicketsPerUser: 5,
        startTime: new Date(now).toISOString(),
        endTime: new Date(now + 7 * 86400000).toISOString(),
      });
    },
    successMessage: 'گردونه قرعه‌کشی جدید ایجاد شد.',
    onSuccess: () => {
      setRaffleTitle('');
      setRafflePrize('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_RAFFLES });
    },
  });

  const drawRaffleMutation = useDomainMutation({
    mutationFn: (id: string) => loyaltyService.drawAdminRaffle(id),
    successMessage: 'قرعه‌کشی با سید تصادفی امن (SecureRandom) برگزار شد!',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_RAFFLES });
    },
  });

  const createStarTournamentMutation = useDomainMutation({
    mutationFn: () =>
      tournamentService.createAdminTournament({
        title: starTitle.trim(),
        gameId: starGameId,
        format: 'SINGLE_ELIMINATION',
        participantType: 'SOLO',
        maxParticipants: 32,
        startTime: new Date(Date.now() + 3 * 86400000).toISOString(),
        prizePoolIrr: Math.round((Number(toEnglishDigits(starPrizeToman)) || 1000000) * 10),
      }),
    successMessage: 'تورنمنت استارلیگ کشوری ایجاد شد.',
    onSuccess: () => {
      setStarTitle('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'tournaments'] });
      void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });

  const generateAdminBracketMutation = useDomainMutation({
    mutationFn: (id: string) => tournamentService.generateAdminBracket(id),
    successMessage: 'براکت استارلیگ تولید شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'tournaments'] });
    },
  });

  const cancelAdminTournamentMutation = useDomainMutation({
    mutationFn: (id: string) =>
      tournamentService.cancelAdminTournament(id, 'لغو توسط مدیریت پلتفرم'),
    successMessage: 'تورنمنت لغو شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'tournaments'] });
    },
  });

  const createRewardMutation = useDomainMutation({
    mutationFn: () =>
      loyaltyService.createAdminReward({
        title: rewardTitle.trim(),
        pointsCost: Math.max(10, Number(toEnglishDigits(rewardPointsCost)) || 200),
        rewardType,
      }),
    successMessage: 'پاداش وفاداری جدید اضافه شد.',
    onSuccess: () => {
      setRewardTitle('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_REWARDS() });
    },
  });

  const createPlanMutation = useDomainMutation({
    mutationFn: () =>
      subscriptionService.createAdminPlan({
        name: planName.trim(),
        code: planCode.trim().toUpperCase(),
        targetType: planTarget,
        tier: planTier,
        durationDays: 30,
        priceRials: Math.round((Number(toEnglishDigits(planPriceToman)) || 100000) * 10),
      }),
    successMessage: 'طرح اشتراک جدید منتشر شد.',
    onSuccess: () => {
      setPlanName('');
      setPlanCode('');
      void queryClient.invalidateQueries({ queryKey: ['subscriptions', 'plans'] });
    },
  });

  const cancelAdminEventMutation = useDomainMutation({
    mutationFn: (eventId: string) =>
      eventService.cancelAdminEvent(eventId, {
        cancellationReason: 'لغو توسط مدیریت کل پلتفرم',
      }),
    successMessage: 'رویداد لغو شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
  });

  const handleUploadReceipt = useCallback(
    async (file: File) => {
      const uploaded = await attachmentUpload.uploadFile({
        file,
        type: 'SETTLEMENT_PAYOUT_RECEIPT',
        entityType: 'SETTLEMENT_REQUEST',
      });
      if (uploaded?.id) setReceiptAttachmentId(uploaded.id);
    },
    [attachmentUpload],
  );

  const firstError = settlementsQuery.error ?? adminTournamentsQuery.error ?? adminEventsQuery.error;

  return {
    activeTab,
    setActiveTab,
    activeNavHref: `${ROUTES.ADMIN_HOME}/finance?tab=${activeTab}`,
    hasLoadError: Boolean(firstError),
    loadErrorMessage: firstError ? resolveErrorMessage(firstError) : null,
    refetchAll: () => {
      void settlementsQuery.refetch();
      void gamesQuery.refetch();
      void adminTournamentsQuery.refetch();
      void adminEventsQuery.refetch();
    },
    settlements: useMemo(() => settlementsQuery.data?.content ?? [], [settlementsQuery.data]),
    games: gamesQuery.data ?? [],
    raffles: rafflesQuery.data ?? [],
    rewards: rewardsQuery.data ?? [],
    adminTournaments: useMemo(
      () => adminTournamentsQuery.data?.content ?? [],
      [adminTournamentsQuery.data],
    ),
    adminEvents: useMemo(() => adminEventsQuery.data?.content ?? [], [adminEventsQuery.data]),
    isLoading: settlementsQuery.isLoading,
    approvingSettlementId,
    setApprovingSettlementId,
    payoutTrackingCode,
    setPayoutTrackingCode,
    receiptAttachmentId,
    rejectReason,
    setRejectReason,
    isUploadingReceipt: attachmentUpload.isUploading,
    handleUploadReceipt,
    handleApproveSettlement: () => approveSettlementMutation.mutate(),
    handleRejectSettlement: (id: string) => rejectSettlementMutation.mutate(id),
    gameTitle,
    setGameTitle,
    gameTitleFa,
    setGameTitleFa,
    gameCategory,
    setGameCategory,
    gameGenre,
    setGameGenre,
    handleCreateGame: () => createGameMutation.mutate(),
    questCode,
    setQuestCode,
    questTitle,
    setQuestTitle,
    questType,
    setQuestType,
    questTargetType,
    setQuestTargetType,
    questTargetCount,
    setQuestTargetCount,
    questRewardPoints,
    setQuestRewardPoints,
    handleCreateQuest: () => createQuestMutation.mutate(),
    raffleTitle,
    setRaffleTitle,
    rafflePrize,
    setRafflePrize,
    raffleCost,
    setRaffleCost,
    handleCreateRaffle: () => createRaffleMutation.mutate(),
    handleDrawRaffle: (id: string) => drawRaffleMutation.mutate(id),
    starTitle,
    setStarTitle,
    starGameId,
    setStarGameId,
    starPrizeToman,
    setStarPrizeToman,
    handleCreateStarTournament: () => createStarTournamentMutation.mutate(),
    handleGenerateAdminBracket: (id: string) => generateAdminBracketMutation.mutate(id),
    handleCancelAdminTournament: (id: string) => cancelAdminTournamentMutation.mutate(id),
    rewardTitle,
    setRewardTitle,
    rewardPointsCost,
    setRewardPointsCost,
    rewardType,
    setRewardType,
    handleCreateReward: () => createRewardMutation.mutate(),
    planName,
    setPlanName,
    planCode,
    setPlanCode,
    planTarget,
    setPlanTarget,
    planTier,
    setPlanTier,
    planPriceToman,
    setPlanPriceToman,
    handleCreatePlan: () => createPlanMutation.mutate(),
    handleCancelAdminEvent: (id: string) => cancelAdminEventMutation.mutate(id),
    actionPending:
      approveSettlementMutation.isPending ||
      rejectSettlementMutation.isPending ||
      createGameMutation.isPending ||
      createQuestMutation.isPending ||
      createRaffleMutation.isPending ||
      drawRaffleMutation.isPending ||
      createStarTournamentMutation.isPending ||
      generateAdminBracketMutation.isPending ||
      cancelAdminTournamentMutation.isPending ||
      createRewardMutation.isPending ||
      createPlanMutation.isPending,
  };
}

