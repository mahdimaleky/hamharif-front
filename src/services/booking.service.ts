import { generateUuid } from '@/lib/utils';

import {
  apiGet,
  apiGetPaged,
  apiPost,
  safePublicGet,
  safePublicPagedGet,
} from './api-client';
import type {
  BookingAvailableSlotResponse,
  BookingFilter,
  BookingResponse,
  BookingSummaryResponse,
  BoostedEmptySlotResponse,
  CancelBookingRequest,
  CancelBookingResponse,
  CheckInRequest,
  CheckInResponse,
  EmptySlotFilter,
  ExtendSessionRequest,
  HoldBookingRequest,
  HoldBookingResponse,
  JoinLobbyResponse,
  OpenLobbyFilter,
  OpenLobbyResponse,
  PageableParams,
  PagedResponse,
  RescheduleBookingRequest,
  ResourceSessionResponse,
  VenueScheduleGridResponse,
  WalkInBookingRequest,
  WalkInResponse,
} from '@/types';

export const bookingService = {
  // Gamer Bookings & Open Lobbies
  holdBooking: (payload: HoldBookingRequest) =>
    apiPost<HoldBookingResponse, HoldBookingRequest>('/bookings/hold', payload),

  confirmPayment: (bookingId: string, idempotencyKey?: string) =>
    apiPost<BookingResponse>(`/bookings/${bookingId}/confirm-payment`, undefined, {
      idempotencyKey: idempotencyKey || generateUuid(),
    }),

  cancelBooking: (bookingId: string, payload?: CancelBookingRequest) =>
    apiPost<CancelBookingResponse, CancelBookingRequest>(
      `/bookings/${bookingId}/cancel`,
      payload,
    ),

  rescheduleBooking: (bookingId: string, payload: RescheduleBookingRequest) =>
    apiPost<BookingResponse, RescheduleBookingRequest>(
      `/bookings/${bookingId}/reschedule`,
      payload,
    ),

  getBookingById: (bookingId: string) => apiGet<BookingResponse>(`/bookings/${bookingId}`),

  getMyBookings: (params?: BookingFilter & PageableParams) =>
    apiGetPaged<BookingSummaryResponse>('/bookings/my', { params }),

  getAvailableSlots: (params: { venueId: string; resourceId: string; date: string }) =>
    apiGet<BookingAvailableSlotResponse[]>('/bookings/available-slots', {
      params,
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getRecommendedSlots: (params?: EmptySlotFilter) =>
    safePublicGet<BoostedEmptySlotResponse[]>('/bookings/recommended-slots', [], { params }),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getOpenLobbies: (
    params?: OpenLobbyFilter & PageableParams,
  ): Promise<PagedResponse<OpenLobbyResponse>> =>
    safePublicPagedGet<OpenLobbyResponse>('/bookings/open-lobbies', { params }),

  getLobbyDetail: (bookingId: string) =>
    apiGet<OpenLobbyResponse>(`/bookings/${bookingId}/lobby`, {
      allowAnonymousFallback: true,
    }),

  joinLobby: (bookingId: string) =>
    apiPost<JoinLobbyResponse>(`/bookings/${bookingId}/join-lobby`),

  leaveLobby: (bookingId: string) =>
    apiPost<void>(`/bookings/${bookingId}/leave-lobby`),

  // Operator Desk Reception
  createWalkIn: (payload: WalkInBookingRequest) =>
    apiPost<WalkInResponse, WalkInBookingRequest>('/operator/bookings/walk-in', payload),

  checkIn: (payload: CheckInRequest) =>
    apiPost<CheckInResponse, CheckInRequest>('/operator/bookings/check-in', payload),

  extendSession: (sessionId: string, payload: ExtendSessionRequest) =>
    apiPost<ResourceSessionResponse, ExtendSessionRequest>(
      `/operator/bookings/sessions/${sessionId}/extend`,
      payload,
    ),

  terminateSessionEarly: (sessionId: string, reason?: string) =>
    apiPost<ResourceSessionResponse>(
      `/operator/bookings/sessions/${sessionId}/terminate-early`,
      undefined,
      { params: reason ? { reason } : undefined },
    ),

  getActiveSessionByResource: (resourceId: string) =>
    apiGet<ResourceSessionResponse>(`/operator/bookings/sessions/resource/${resourceId}`),

  getOperatorScheduleGrid: (venueId: string, date: string) =>
    apiGet<VenueScheduleGridResponse>('/operator/bookings/schedule-grid', {
      params: { venueId, date },
    }),

  forceCancelBooking: (bookingId: string, reason?: string) =>
    apiPost<CancelBookingResponse>(
      `/operator/bookings/${bookingId}/force-cancel`,
      undefined,
      { params: reason ? { reason } : undefined },
    ),

  // Admin Bookings & Jobs
  getAdminBookings: (params?: BookingFilter & PageableParams) =>
    apiGetPaged<BookingSummaryResponse>('/admin/bookings', { params }),

  runHoldExpiryJob: () =>
    apiPost<{ expiredBookingsCount: number }>('/admin/bookings/jobs/hold-expiry'),

  runNoShowJob: () =>
    apiPost<{ noShowBookingsCount: number }>('/admin/bookings/jobs/no-show'),

  runSessionCompletionJob: () =>
    apiPost<{ completedSessionsCount: number }>('/admin/bookings/jobs/session-completion'),
};

