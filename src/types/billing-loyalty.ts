// ============================================================================
// HAMHARIF (هم‌حریف) — Domains 11, 12, 13: Billing, Subscriptions & Loyalty
// ============================================================================

import type { PlanFeatures, SubscriptionUsageStats } from './common';
import type {
  DailyTicketStatusEnum,
  LedgerEntryTypeEnum,
  LoyaltySourceEnum,
  LoyaltyTierEnum,
  LoyaltyTransactionTypeEnum,
  PaymentGatewayProviderEnum,
  PaymentTransactionStatusEnum,
  PaymentTransactionTypeEnum,
  PredictionStakeTypeEnum,
  PredictionStatusEnum,
  QuestTargetTypeEnum,
  QuestTypeEnum,
  RaffleStatusEnum,
  RewardTypeEnum,
  SettlementStatusEnum,
  SubscriptionStatusEnum,
  SubscriptionTargetEnum,
  SubscriptionTierEnum,
  VoucherStatusEnum,
  WalletStatusEnum,
  WalletTransactionTypeEnum,
} from './enums';

// ================= BILLING, WALLET & SETTLEMENTS =================
export interface WalletTransactionFilter {
  walletId?: string;
  transactionType?: WalletTransactionTypeEnum;
  fromDate?: string;
  toDate?: string;
}

export interface LedgerEntryFilter {
  accountId?: string;
  bookingId?: string;
  entryType?: LedgerEntryTypeEnum;
  isReleased?: boolean;
  fromDate?: string;
  toDate?: string;
}

export interface SettlementFilter {
  venueId?: string;
  status?: SettlementStatusEnum;
  requestedBy?: string;
  fromDate?: string;
  toDate?: string;
}

export interface TopUpWalletRequest {
  amountIrr: number; // min 10,000 IRR
  callbackUrl?: string;
}

export interface InitiatePaymentRequest {
  transactionType: PaymentTransactionTypeEnum;
  amountIrr: number; // min 1,000 IRR
  bookingId?: string;
  callbackUrl?: string;
  idempotencyKey?: string;
}

export interface PayBookingWithWalletRequest {
  bookingId: string;
}

export interface PaymentCallbackRequest {
  authority: string;
  status?: string;
}

export interface CreateSettlementRequest {
  venueId: string;
  amountIrr: number; // min 100,000 IRR
  notes?: string;
}

export interface ApproveSettlementRequest {
  payoutTrackingCode: string;
  payoutReceiptAttachmentId?: string;
  notes?: string;
}

export interface RejectSettlementRequest {
  rejectionReason: string;
}

export interface WalletResponse {
  id: string;
  userId: string;
  balanceIrr: number;
  status: WalletStatusEnum;
}

export interface WalletTransactionResponse {
  id: string;
  walletId: string;
  transactionType: WalletTransactionTypeEnum;
  amountIrr: number;
  balanceBeforeIrr: number;
  balanceAfterIrr: number;
  referenceId?: string;
  description?: string;
  createdAt: string;
}

export interface PaymentInitiationResponse {
  transactionId: string;
  authorityToken: string;
  paymentGatewayUrl: string;
  amountIrr: number;
}

export interface PaymentVerificationResponse {
  transactionId: string;
  status: PaymentTransactionStatusEnum;
  amountIrr: number;
  pspReferenceId?: string;
  cardPanMasked?: string;
  bookingId?: string;
  message: string;
  verifiedAt: string;
}

export interface PaymentTransactionResponse {
  id: string;
  userId: string;
  transactionType: PaymentTransactionTypeEnum;
  status: PaymentTransactionStatusEnum;
  amountIrr: number;
  authorityToken: string;
  gatewayProvider: PaymentGatewayProviderEnum;
  bookingId?: string;
  pspReferenceId?: string;
  cardPanMasked?: string;
  failureReason?: string;
  paidAt?: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface VenueLedgerResponse {
  id: string;
  venueId: string;
  venueName: string;
  holdingBalanceIrr: number;
  availableBalanceIrr: number;
  settlementPendingBalanceIrr: number;
  totalPaidOutIrr: number;
  totalSettledAndPendingIrr: number;
  totalGrossEarningsIrr: number;
}

export interface LedgerEntryResponse {
  id: string;
  accountId: string;
  bookingId?: string;
  bookingNumber?: string;
  entryType: LedgerEntryTypeEnum;
  grossAmountIrr: number;
  pspFeeIrr: number;
  netInflowIrr: number;
  platformCommissionIrr: number;
  platformVatIrr: number;
  venueNetIrr: number;
  platformTotalIrr: number;
  commissionRateSnapshot: number;
  taxRateSnapshot: number;
  releaseDueAt?: string;
  isReleased: boolean;
  releasedAt?: string;
  idempotencyKey?: string;
  description?: string;
  createdAt: string;
}

export interface SettlementResponse {
  id: string;
  venueId: string;
  venueName: string;
  amountIrr: number;
  shebaNumber: string;
  status: SettlementStatusEnum;
  requestedBy: string;
  requesterName: string;
  reviewedBy?: string;
  reviewerName?: string;
  reviewedAt?: string;
  payoutTrackingCode?: string;
  payoutReceiptAttachmentId?: string;
  rejectionReason?: string;
  notes?: string;
  createdAt: string;
}

// ================= SUBSCRIPTIONS =================
export interface CreateSubscriptionPlanRequest {
  name: string;
  code: string;
  targetType: SubscriptionTargetEnum;
  tier: SubscriptionTierEnum;
  durationDays: number;
  priceRials: number;
  features?: PlanFeatures;
}

export interface SubscribeRequest {
  targetType: SubscriptionTargetEnum;
  targetId: string;
  planId: string;
  autoRenew?: boolean;
}

export interface SubscriptionPlanResponse {
  id: string;
  name: string;
  code: string;
  targetType: SubscriptionTargetEnum;
  tier: SubscriptionTierEnum;
  durationDays: number;
  priceRials: number;
  features: PlanFeatures;
  isActive: boolean;
  createdAt: string;
}

export interface SubscriptionResponse {
  id: string;
  targetType: SubscriptionTargetEnum;
  targetId: string;
  userId: string;
  planId: string;
  planName: string;
  planCode: string;
  status: SubscriptionStatusEnum;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  usageStats: SubscriptionUsageStats;
  planFeatures: PlanFeatures;
  createdAt: string;
}

// ================= LOYALTY, QUESTS, PREDICTIONS & RAFFLES =================
export interface CreateLoyaltyRewardRequest {
  title: string;
  description?: string;
  pointsCost: number;
  rewardType: RewardTypeEnum;
  venueId?: string;
  discountPercentage?: number;
  maxDiscountRials?: number;
  stock?: number;
  validityDays?: number;
}

export interface VerifyVoucherRequest {
  voucherCode: string;
  venueId?: string;
}

export interface CreateLoyaltyRaffleRequest {
  title: string;
  description?: string;
  ticketPointsCost: number;
  maxTicketsPerUser: number;
  prizeDescription: string;
  startTime: string;
  endTime: string;
}

export interface CreateQuestDefinitionRequest {
  code: string;
  title: string;
  description?: string;
  questType: QuestTypeEnum;
  targetType: QuestTargetTypeEnum;
  targetCount: number;
  rewardPoints?: number;
  rewardXp?: number;
  iconUrl?: string;
  displayOrder?: number;
}

export interface SubmitPredictionRequest {
  matchId: string;
  stakeType: PredictionStakeTypeEnum;
  stakePoints?: number;
  predictedWinnerUserId?: string;
  predictedSideIndex: number;
}

export interface LoyaltyAccountResponse {
  id: string;
  userId: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  tier: LoyaltyTierEnum;
}

export interface LoyaltyTransactionResponse {
  id: string;
  accountId: string;
  userId: string;
  amount: number;
  balanceAfter: number;
  type: LoyaltyTransactionTypeEnum;
  source: LoyaltySourceEnum;
  referenceId?: string;
  description?: string;
  createdAt: string;
}

export interface LoyaltyRewardResponse {
  id: string;
  title: string;
  description?: string;
  pointsCost: number;
  rewardType: RewardTypeEnum;
  venueId?: string;
  discountPercentage?: number;
  maxDiscountRials?: number;
  stock?: number;
  isActive: boolean;
  validityDays: number;
  createdAt: string;
}

export interface LoyaltyVoucherResponse {
  id: string;
  rewardId: string;
  rewardTitle: string;
  userId: string;
  voucherCode: string;
  status: VoucherStatusEnum;
  expiresAt: string;
  redeemedAt?: string;
  redeemedByUserId?: string;
  redeemedAtVenueId?: string;
  createdAt: string;
}

export interface LoyaltyRaffleResponse {
  id: string;
  title: string;
  description?: string;
  ticketPointsCost: number;
  maxTicketsPerUser: number;
  totalTicketsSold: number;
  prizeDescription: string;
  startTime: string;
  endTime: string;
  status: RaffleStatusEnum;
  winnerUserId?: string;
  winnerTicketNumber?: number;
  randomSeed?: string;
  drawnAt?: string;
  createdAt: string;
}

export interface LoyaltyRaffleTicketResponse {
  id: string;
  raffleId: string;
  userId: string;
  ticketNumber: number;
  createdAt: string;
}

export interface QuestDefinitionResponse {
  id: string;
  code: string;
  title: string;
  description?: string;
  questType: QuestTypeEnum;
  targetType: QuestTargetTypeEnum;
  targetCount: number;
  rewardPoints: number;
  rewardXp: number;
  iconUrl?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface UserQuestProgressResponse {
  id: string;
  questId: string;
  questCode: string;
  questTitle: string;
  questDescription?: string;
  questType: QuestTypeEnum;
  targetType: QuestTargetTypeEnum;
  targetCount: number;
  currentCount: number;
  rewardPoints: number;
  rewardXp: number;
  iconUrl?: string;
  periodKey: string;
  isCompleted: boolean;
  isClaimed: boolean;
  completedAt?: string;
  claimedAt?: string;
}

export interface DailyTicketResponse {
  id: string;
  userId: string;
  ticketDate: string; // LocalDate YYYY-MM-DD
  issuedAt: string;
  expiresAt: string;
  status: DailyTicketStatusEnum;
  usedAt?: string;
  predictionId?: string;
}

export interface DailyTicketSummaryResponse {
  hasClaimedToday: boolean;
  todayTicket?: DailyTicketResponse;
  totalActiveTickets: number;
}

export interface MatchPredictionResponse {
  id: string;
  userId: string;
  matchId: string;
  dailyTicketId?: string;
  stakeType: PredictionStakeTypeEnum;
  stakePoints: number;
  predictedWinnerUserId?: string;
  predictedSideIndex: number;
  status: PredictionStatusEnum;
  pointsWon?: number;
  xpWon?: number;
  settledAt?: string;
  settlementReason?: string;
  createdAt: string;
}

export interface MatchPredictionPoolResponse {
  matchId: string;
  totalPredictions: number;
  side1Predictions: number;
  side2Predictions: number;
  side1Percentage: number;
  side2Percentage: number;
}

