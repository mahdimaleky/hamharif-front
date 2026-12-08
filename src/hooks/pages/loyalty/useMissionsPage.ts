'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useActiveSubscriptionQuery,
  useClaimDailyTicketMutation,
  useClaimQuestMutation,
  useDailyTicketSummaryQuery,
  useLoyaltyAccountQuery,
  useLoyaltyQuestsQuery,
  useLoyaltyRafflesQuery,
  useLoyaltyRewardsQuery,
  useMatchPredictionPoolQuery,
  useMyPredictionsQuery,
  useRedeemRewardMutation,
  useSubmitPredictionMutation,
  useSubscribeMutation,
  useSubscriptionPlansQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import { useMyMatchesQuery } from '@/hooks/queries/usePlayerMatchQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { LoyaltyRaffleResponse, PredictionStakeTypeEnum } from '@/types';

export function useMissionsPage() {
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));

  const [activeTab, setActiveTab] = useState<'quests' | 'predictions' | 'raffles' | 'subscriptions'>(
    'quests',
  );
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [predictedSideIndex, setPredictedSideIndex] = useState<number>(1);
  const [stakeType, setStakeType] = useState<PredictionStakeTypeEnum>('FREE_DAILY_TICKET');
  const [stakePoints, setStakePoints] = useState('50');

  // Modals (X21, X22, X23, X24)
  const [activeRaffle, setActiveRaffle] = useState<LoyaltyRaffleResponse | null>(null);
  const [isLoyaltyModalOpen, setIsLoyaltyModalOpen] = useState(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [isSubscriptionManageOpen, setIsSubscriptionManageOpen] = useState(false);

  const accountQuery = useLoyaltyAccountQuery(isAuthenticated);
  const questsQuery = useLoyaltyQuestsQuery(isAuthenticated);
  const rafflesQuery = useLoyaltyRafflesQuery();
  const rewardsQuery = useLoyaltyRewardsQuery();
  const dailyTicketQuery = useDailyTicketSummaryQuery(isAuthenticated);
  const myMatchesQuery = useMyMatchesQuery({ page: 0, size: 10 }, isAuthenticated);
  const myPredictionsQuery = useMyPredictionsQuery({ page: 0, size: 10 }, isAuthenticated);
  const poolQuery = useMatchPredictionPoolQuery(selectedMatchId || undefined);

  const plansQuery = useSubscriptionPlansQuery('PLAYER');
  const activeSubscriptionQuery = useActiveSubscriptionQuery(
    'PLAYER',
    isAuthenticated ? user?.id : undefined,
  );

  const claimQuestMutation = useClaimQuestMutation();
  const redeemRewardMutation = useRedeemRewardMutation();
  const claimDailyTicketMutation = useClaimDailyTicketMutation();
  const submitPredictionMutation = useSubmitPredictionMutation();
  const subscribeMutation = useSubscribeMutation();

  const matchesForPrediction = useMemo(
    () => myMatchesQuery.data?.content ?? [],
    [myMatchesQuery.data],
  );

  const effectiveMatchId = useMemo(() => {
    if (selectedMatchId) return selectedMatchId;
    return matchesForPrediction[0]?.id ?? '';
  }, [matchesForPrediction, selectedMatchId]);

  const handleClaimQuest = useCallback(
    async (progressId: string) => {
      await claimQuestMutation.mutateAsync(progressId);
    },
    [claimQuestMutation],
  );

  const handleRedeemReward = useCallback(
    async (rewardId: string) => {
      await redeemRewardMutation.mutateAsync(rewardId);
    },
    [redeemRewardMutation],
  );

  const handleClaimDailyTicket = useCallback(async () => {
    await claimDailyTicketMutation.mutateAsync();
  }, [claimDailyTicketMutation]);

  const handleSubmitPrediction = useCallback(async () => {
    if (!effectiveMatchId) return;
    await submitPredictionMutation.mutateAsync({
      matchId: effectiveMatchId,
      stakeType,
      stakePoints: stakeType === 'LOYALTY_POINTS' ? Number(stakePoints) || 50 : undefined,
      predictedSideIndex,
    });
  }, [effectiveMatchId, predictedSideIndex, stakePoints, stakeType, submitPredictionMutation]);

  const handleSubscribe = useCallback(
    async (planId: string) => {
      if (!user?.id) return;
      await subscribeMutation.mutateAsync({
        targetType: 'PLAYER',
        targetId: user.id,
        planId,
        autoRenew: true,
      });
    },
    [subscribeMutation, user],
  );

  return {
    isAuthenticated,
    activeTab,
    setActiveTab,
    account: accountQuery.data ?? null,
    quests: questsQuery.data ?? [],
    raffles: rafflesQuery.data ?? [],
    rewards: rewardsQuery.data ?? [],
    dailyTicketSummary: dailyTicketQuery.data ?? null,
    matchesForPrediction,
    effectiveMatchId,
    setSelectedMatchId,
    predictedSideIndex,
    setPredictedSideIndex,
    stakeType,
    setStakeType,
    stakePoints,
    setStakePoints,
    predictionPool: poolQuery.data ?? null,
    myPredictions: myPredictionsQuery.data?.content ?? [],
    plans: plansQuery.data ?? [],
    activeSubscription: activeSubscriptionQuery.data ?? null,
    isLoading:
      accountQuery.isLoading ||
      questsQuery.isLoading ||
      rafflesQuery.isLoading ||
      plansQuery.isLoading,
    claimQuestPending: claimQuestMutation.isPending,
    redeemPending: redeemRewardMutation.isPending,
    claimTicketPending: claimDailyTicketMutation.isPending,
    submitPredictionPending: submitPredictionMutation.isPending,
    subscribePending: subscribeMutation.isPending,
    handleClaimQuest,
    handleRedeemReward,
    handleClaimDailyTicket,
    handleSubmitPrediction,
    handleSubscribe,
    // Modals X21-X24
    activeRaffle,
    setActiveRaffle,
    isLoyaltyModalOpen,
    setIsLoyaltyModalOpen,
    isReferralModalOpen,
    setIsReferralModalOpen,
    isSubscriptionManageOpen,
    setIsSubscriptionManageOpen,
  };
}

