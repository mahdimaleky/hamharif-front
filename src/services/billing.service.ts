import { generateUuid } from '@/lib/utils';

import { apiGet, apiGetPaged, apiPost } from './api-client';
import type {
  ApproveSettlementRequest,
  BookingResponse,
  CreateSettlementRequest,
  InitiatePaymentRequest,
  LedgerEntryFilter,
  LedgerEntryResponse,
  PageableParams,
  PayBookingWithWalletRequest,
  PaymentCallbackRequest,
  PaymentInitiationResponse,
  PaymentVerificationResponse,
  RejectSettlementRequest,
  SettlementFilter,
  SettlementResponse,
  TopUpWalletRequest,
  VenueContractResponse,
  VenueLedgerResponse,
  WalletResponse,
  WalletTransactionFilter,
  WalletTransactionResponse,
} from '@/types';

export const billingService = {
  // Player Wallet
  getWallet: () => apiGet<WalletResponse>('/wallet'),

  getWalletTransactions: (params?: WalletTransactionFilter & PageableParams) =>
    apiGetPaged<WalletTransactionResponse>('/wallet/transactions', { params }),

  topUpWallet: (payload: TopUpWalletRequest) =>
    apiPost<PaymentInitiationResponse, TopUpWalletRequest>('/wallet/topup', payload),

  payBookingWithWallet: (payload: PayBookingWithWalletRequest) =>
    apiPost<BookingResponse, PayBookingWithWalletRequest>('/wallet/pay-booking', payload),

  // Payments & Gateway
  initiatePayment: (payload: InitiatePaymentRequest) =>
    apiPost<PaymentInitiationResponse, InitiatePaymentRequest>('/payments/initiate', {
      ...payload,
      idempotencyKey: payload.idempotencyKey || generateUuid(),
    }),

  payBookingViaPayments: (payload: PayBookingWithWalletRequest) =>
    apiPost<BookingResponse, PayBookingWithWalletRequest>(
      '/payments/bookings/pay-with-wallet',
      payload,
    ),

  verifyPaymentCallback: (payload: PaymentCallbackRequest) =>
    apiPost<PaymentVerificationResponse, PaymentCallbackRequest>('/payments/callback', payload, {
      skipAuthHeader: true,
    }),

  // Venue Operator / Owner Financial Ledger & Settlements
  getVenueLedger: (venueId: string) =>
    apiGet<VenueLedgerResponse>('/operator/billing/ledger', { params: { venueId } }),

  getVenueLedgerEntries: (
    venueId: string,
    params?: LedgerEntryFilter & PageableParams,
  ) =>
    apiGetPaged<LedgerEntryResponse>('/operator/billing/ledger/entries', {
      params: { venueId, ...params },
    }),

  createSettlement: (payload: CreateSettlementRequest) =>
    apiPost<SettlementResponse, CreateSettlementRequest>(
      '/operator/billing/settlements',
      payload,
    ),

  getMyVenueSettlements: (venueId: string, params?: PageableParams) =>
    apiGetPaged<SettlementResponse>('/operator/billing/settlements/my', {
      params: { venueId, ...params },
    }),

  getOperatorVenueContract: (venueId: string) =>
    apiGet<VenueContractResponse>('/operator/billing/contract', { params: { venueId } }),

  // Admin Billing Governance
  getAdminSettlements: (params?: SettlementFilter & PageableParams) =>
    apiGetPaged<SettlementResponse>('/admin/billing/settlements', { params }),

  approveAdminSettlement: (settlementId: string, payload: ApproveSettlementRequest) =>
    apiPost<SettlementResponse, ApproveSettlementRequest>(
      `/admin/billing/settlements/${settlementId}/approve`,
      payload,
    ),

  rejectAdminSettlement: (settlementId: string, payload: RejectSettlementRequest) =>
    apiPost<SettlementResponse, RejectSettlementRequest>(
      `/admin/billing/settlements/${settlementId}/reject`,
      payload,
    ),

  runReleaseHoldingJob: () =>
    apiPost<{ releasedCount: number }>('/admin/billing/jobs/release-holding'),
};

