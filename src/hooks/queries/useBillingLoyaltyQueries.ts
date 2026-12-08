'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { billingService, loyaltyService, subscriptionService } from '@/services';
import type {
  CreateSettlementRequest,
  PageableParams,
  PayBookingWithWalletRequest,
  SubscribeRequest,
  SubmitPredictionRequest,
  SubscriptionTargetEnum,
  TopUpWalletRequest,
  VerifyVoucherRequest,
  WalletTransactionFilter,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= BILLING & WALLET =================
export function useWalletQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.WALLET,
    queryFn: () => billingService.getWallet(),
    enabled,
  });
}

export function useWalletTransactionsQuery(params?: WalletTransactionFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.WALLET_TRANSACTIONS(params as Record<string, unknown>),
    queryFn: () => billingService.getWalletTransactions(params),
  });
}

export function useTopUpWalletMutation() {
  return useDomainMutation({
    mutationFn: (payload: TopUpWalletRequest) => billingService.topUpWallet(payload),
  });
}

export function usePayBookingWithWalletMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: PayBookingWithWalletRequest) => billingService.payBookingWithWallet(payload),
    successMessage: 'پرداخت رزرو از کیف پول با موفقیت انجام شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BOOKING_DETAIL(vars.bookingId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
      void queryClient.invalidateQueries({ queryKey: ['wallet', 'transactions'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'open-lobbies'] });
    },
  });
}

export function useVenueLedgerQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_LEDGER(venueId ?? ''),
    queryFn: () => billingService.getVenueLedger(venueId!),
    enabled: Boolean(venueId),
  });
}

export function useCreateSettlementMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateSettlementRequest) => billingService.createSettlement(payload),
    successMessage: 'درخواست تسویه‌حساب ثبت شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.VENUE_LEDGER(vars.venueId) });
      void queryClient.invalidateQueries({
        queryKey: ['operator', 'billing', 'settlements', vars.venueId],
      });
    },
  });
}

// ================= SUBSCRIPTIONS =================
export function useSubscriptionPlansQuery(targetType?: SubscriptionTargetEnum) {
  return useQuery({
    queryKey: QUERY_KEYS.SUBSCRIPTION_PLANS(targetType),
    queryFn: () => subscriptionService.listPlans(targetType),
  });
}

export function useActiveSubscriptionQuery(
  targetType: SubscriptionTargetEnum,
  targetId?: string,
) {
  return useQuery({
    queryKey: QUERY_KEYS.ACTIVE_SUBSCRIPTION(targetType, targetId ?? ''),
    queryFn: () => subscriptionService.getActiveSubscription(targetType, targetId!),
    enabled: Boolean(targetId),
  });
}

export function useSubscribeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: SubscribeRequest) => subscriptionService.subscribe(payload),
    successMessage: 'اشتراک با موفقیت فعال شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACTIVE_SUBSCRIPTION(vars.targetType, vars.targetId),
      });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

export function useCancelSubscriptionMutation(targetType: SubscriptionTargetEnum, targetId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (subscriptionId: string) => subscriptionService.cancelSubscription(subscriptionId),
    successMessage: 'اشتراک با موفقیت لغو شد و تا پایان دوره جاری معتبر است.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACTIVE_SUBSCRIPTION(targetType, targetId),
      });
    },
  });
}

// ================= LOYALTY, QUESTS & PREDICTIONS =================
export function useLoyaltyAccountQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_ME,
    queryFn: () => loyaltyService.getMyAccount(),
    enabled,
  });
}

export function useLoyaltyTransactionsQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_TRANSACTIONS(params as Record<string, unknown>),
    queryFn: () => loyaltyService.getTransactions(params),
    enabled,
  });
}

export function useLoyaltyVouchersQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_VOUCHERS_ME(params as Record<string, unknown>),
    queryFn: () => loyaltyService.getMyVouchers(params),
    enabled,
  });
}

export function useBuyRaffleTicketMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (raffleId: string) => loyaltyService.buyRaffleTicket(raffleId),
    successMessage: 'بلیت قرعه‌کشی با موفقیت صادر شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_RAFFLES });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_ME });
    },
  });
}

export function useMyPredictionsQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_PREDICTIONS(params as Record<string, unknown>),
    queryFn: () => loyaltyService.getMyPredictions(params),
    enabled,
  });
}

export function useMatchPredictionPoolQuery(matchId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.MATCH_PREDICTION_POOL(matchId ?? ''),
    queryFn: () => loyaltyService.getMatchPredictionPool(matchId!),
    enabled: Boolean(matchId),
  });
}

export function useLoyaltyRewardsQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_REWARDS(venueId),
    queryFn: () => loyaltyService.getRewards(venueId),
  });
}

export function useLoyaltyQuestsQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_QUESTS,
    queryFn: () => loyaltyService.getMyQuests(),
    enabled,
  });
}

export function useLoyaltyRafflesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.LOYALTY_RAFFLES,
    queryFn: () => loyaltyService.getRaffles(),
  });
}

export function useDailyTicketSummaryQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.DAILY_TICKET_SUMMARY,
    queryFn: () => loyaltyService.getDailyTicketSummary(),
    enabled,
  });
}

export function useRedeemRewardMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (rewardId: string) => loyaltyService.redeemReward(rewardId),
    successMessage: 'پاداش با موفقیت دریافت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_ME });
    },
  });
}

export function useVerifyVoucherMutation() {
  return useDomainMutation({
    mutationFn: (payload: VerifyVoucherRequest) => loyaltyService.verifyVoucher(payload),
    successMessage: 'کد جایزه با موفقیت اعمال و ابطال شد.',
  });
}

export function useClaimQuestMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (progressId: string) => loyaltyService.claimQuestReward(progressId),
    successMessage: 'جایزه مأموریت به حساب شما اضافه شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_QUESTS });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_ME });
    },
  });
}

export function useClaimDailyTicketMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: () => loyaltyService.claimDailyTicket(),
    successMessage: 'بلیت رایگان پیش‌بینی امروز دریافت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DAILY_TICKET_SUMMARY });
    },
  });
}

export function useSubmitPredictionMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: SubmitPredictionRequest) => loyaltyService.submitPrediction(payload),
    successMessage: 'پیش‌بینی شما با موفقیت ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DAILY_TICKET_SUMMARY });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOYALTY_ME });
    },
  });
}

