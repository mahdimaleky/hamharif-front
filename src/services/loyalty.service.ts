import {
  apiGet,
  apiGetPaged,
  apiPatch,
  apiPost,
  safePublicGet,
} from './api-client';
import type {
  CreateLoyaltyRaffleRequest,
  CreateLoyaltyRewardRequest,
  CreateQuestDefinitionRequest,
  DailyTicketResponse,
  DailyTicketSummaryResponse,
  LoyaltyAccountResponse,
  LoyaltyRaffleResponse,
  LoyaltyRaffleTicketResponse,
  LoyaltyRewardResponse,
  LoyaltyTransactionResponse,
  LoyaltyVoucherResponse,
  MatchPredictionPoolResponse,
  MatchPredictionResponse,
  PageableParams,
  QuestDefinitionResponse,
  SubmitPredictionRequest,
  UserQuestProgressResponse,
  VerifyVoucherRequest,
} from '@/types';

export const loyaltyService = {
  getMyAccount: () => apiGet<LoyaltyAccountResponse>('/loyalty/me'),

  getTransactions: (params?: PageableParams) =>
    apiGetPaged<LoyaltyTransactionResponse>('/loyalty/transactions', { params }),

  getRewards: (venueId?: string) =>
    safePublicGet<LoyaltyRewardResponse[]>('/loyalty/rewards', [], {
      params: venueId ? { venueId } : undefined,
    }),

  getRewardById: (id: string) =>
    apiGet<LoyaltyRewardResponse>(`/loyalty/rewards/${id}`, { allowAnonymousFallback: true }),

  createAdminReward: (payload: CreateLoyaltyRewardRequest) =>
    apiPost<LoyaltyRewardResponse, CreateLoyaltyRewardRequest>('/loyalty/rewards', payload),

  redeemReward: (id: string) =>
    apiPost<LoyaltyVoucherResponse>(`/loyalty/rewards/${id}/redeem`),

  getMyVouchers: (params?: PageableParams) =>
    apiGetPaged<LoyaltyVoucherResponse>('/loyalty/vouchers/me', { params }),

  getVoucherByCode: (code: string) =>
    apiGet<LoyaltyVoucherResponse>(`/loyalty/vouchers/${encodeURIComponent(code)}`, {
      allowAnonymousFallback: true,
    }),

  verifyVoucher: (payload: VerifyVoucherRequest) =>
    apiPost<LoyaltyVoucherResponse, VerifyVoucherRequest>('/loyalty/vouchers/verify', payload),

  // Quests
  getMyQuests: () => apiGet<UserQuestProgressResponse[]>('/loyalty/quests'),

  claimQuestReward: (progressId: string) =>
    apiPost<UserQuestProgressResponse>(`/loyalty/quests/progress/${progressId}/claim`),

  createAdminQuest: (payload: CreateQuestDefinitionRequest) =>
    apiPost<QuestDefinitionResponse, CreateQuestDefinitionRequest>(
      '/admin/gamification/quests',
      payload,
    ),

  toggleAdminQuestStatus: (questId: string, isActive: boolean) =>
    apiPatch<void>(`/admin/gamification/quests/${questId}/status`, undefined, {
      params: { isActive },
    }),

  // Daily Tickets & Match Predictions
  claimDailyTicket: () => apiPost<DailyTicketResponse>('/loyalty/daily-tickets/claim'),

  getDailyTicketSummary: () =>
    apiGet<DailyTicketSummaryResponse>('/loyalty/daily-tickets/summary'),

  getMyDailyTickets: (params?: PageableParams) =>
    apiGetPaged<DailyTicketResponse>('/loyalty/daily-tickets/my', { params }),

  submitPrediction: (payload: SubmitPredictionRequest) =>
    apiPost<MatchPredictionResponse, SubmitPredictionRequest>('/loyalty/predictions', payload),

  getMatchPredictionPool: (matchId: string) =>
    safePublicGet<MatchPredictionPoolResponse | null>(
      `/loyalty/predictions/matches/${matchId}/pool`,
      null,
    ),

  getMyPredictions: (params?: PageableParams) =>
    apiGetPaged<MatchPredictionResponse>('/loyalty/predictions/my', { params }),

  // Raffles
  getRaffles: () => safePublicGet<LoyaltyRaffleResponse[]>('/loyalty/raffles', []),

  getRaffleById: (id: string) =>
    apiGet<LoyaltyRaffleResponse>(`/loyalty/raffles/${id}`, { allowAnonymousFallback: true }),

  createAdminRaffle: (payload: CreateLoyaltyRaffleRequest) =>
    apiPost<LoyaltyRaffleResponse, CreateLoyaltyRaffleRequest>('/loyalty/raffles', payload),

  buyRaffleTicket: (id: string) =>
    apiPost<LoyaltyRaffleTicketResponse>(`/loyalty/raffles/${id}/buy-ticket`),

  drawAdminRaffle: (id: string) =>
    apiPost<LoyaltyRaffleResponse>(`/loyalty/raffles/${id}/draw`),
};

