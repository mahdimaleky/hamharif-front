'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { bookingService, venueService } from '@/services';
import type {
  BookingFilter,
  CancelBookingRequest,
  CheckInRequest,
  CreatePartnerRegistrationRequest,
  CreateVenueRequest,
  CreateVenueResourceRequest,
  CreateVenueReviewRequest,
  EmptySlotFilter,
  EquipmentTypeEnum,
  ExtendSessionRequest,
  HappyHourConfigRequest,
  HoldBookingRequest,
  OpenLobbyFilter,
  PageableParams,
  RescheduleBookingRequest,
  ResourceStatusEnum,
  VenueFilter,
  WalkInBookingRequest,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= VENUES & CATALOG =================
export function useGamesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.GAMES,
    queryFn: () => venueService.getGames(),
    staleTime: 5 * 60 * 1000,
    retry: 2,
    refetchOnMount: (query) =>
      !query.state.data || query.state.data.length === 0 ? 'always' : false,
  });
}

export function useAmenitiesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.AMENITIES,
    queryFn: () => venueService.getAmenities(),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useVenueCategoriesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_CATEGORIES,
    queryFn: () => venueService.getCategories(),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useVenuesQuery(params?: VenueFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUES(params as Record<string, unknown>),
    queryFn: () => venueService.listVenues(params),
  });
}

export function useVenueByIdQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_BY_ID(venueId ?? ''),
    queryFn: () => venueService.getVenueById(venueId!),
    enabled: Boolean(venueId),
  });
}

export function useVenueResourcesQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_RESOURCES(venueId ?? ''),
    queryFn: () => venueService.getResources(venueId!),
    enabled: Boolean(venueId),
  });
}

export function useVenueGamesQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_GAMES(venueId ?? ''),
    queryFn: () => venueService.getVenueGames(venueId!),
    enabled: Boolean(venueId),
  });
}

export function useVenueHappyHourQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_HAPPY_HOUR(venueId ?? ''),
    queryFn: () => venueService.getHappyHour(venueId!),
    enabled: Boolean(venueId),
    retry: false,
  });
}

export function useVenueSlotsQuery(
  venueId?: string,
  params?: { date?: string; equipmentType?: EquipmentTypeEnum },
) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_SLOTS(venueId ?? '', params?.date),
    queryFn: () => venueService.getAvailableSlots(venueId!, params),
    enabled: Boolean(venueId),
  });
}

export function useVenueReviewsQuery(venueId?: string, page = 0) {
  return useQuery({
    queryKey: QUERY_KEYS.VENUE_REVIEWS(venueId ?? '', page),
    queryFn: () => venueService.getReviews(venueId!, { page, size: 10 }),
    enabled: Boolean(venueId),
  });
}

export function useCreateVenueReviewMutation(venueId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateVenueReviewRequest) => venueService.createReview(venueId, payload),
    successMessage: 'نظر و امتیاز شما ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['venues', venueId, 'reviews'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.VENUE_BY_ID(venueId) });
      void queryClient.invalidateQueries({ queryKey: ['venues', 'list'] });
    },
  });
}

export function useSubmitPartnerRegistrationMutation() {
  return useDomainMutation({
    mutationFn: (payload: CreatePartnerRegistrationRequest) =>
      venueService.submitPartnerRegistration(payload),
    successMessage: 'درخواست همکاری با موفقیت ثبت شد.',
  });
}

export function useMyVenuesQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_VENUES(params as Record<string, unknown>),
    queryFn: () => venueService.getMyVenues(params),
    enabled,
  });
}

export function useCreateVenueMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateVenueRequest) => venueService.createVenue(payload),
    successMessage: 'مجموعه جدید ثبت شد و در انتظار تایید است.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['venue-management'] });
    },
  });
}

export function useCreateVenueResourceMutation(venueId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateVenueResourceRequest) =>
      venueService.createResource(venueId, payload),
    successMessage: 'تجهیز جدید اضافه شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.VENUE_RESOURCES(venueId) });
    },
  });
}

export function useUpdateHappyHourMutation(venueId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: HappyHourConfigRequest) => venueService.updateHappyHour(venueId, payload),
    successMessage: 'تنظیمات ساعت خوش ذخیره شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.VENUE_BY_ID(venueId) });
    },
  });
}

export function useOperatorFloorGridQuery(venueId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.OPERATOR_FLOOR_GRID(venueId ?? ''),
    queryFn: () => venueService.getOperatorFloorGrid(venueId!),
    enabled: Boolean(venueId),
    refetchInterval: 20_000,
  });
}

export function useUpdateResourceStatusMutation(venueId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ resourceId, status }: { resourceId: string; status: ResourceStatusEnum }) =>
      venueService.updateOperatorResourceStatus(venueId, resourceId, status),
    successMessage: 'وضعیت ایستگاه به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.OPERATOR_FLOOR_GRID(venueId) });
    },
  });
}

// ================= BOOKINGS & OPEN LOBBIES =================
export function useBookingAvailableSlotsQuery(
  venueId?: string,
  resourceId?: string,
  date?: string,
) {
  return useQuery({
    queryKey: QUERY_KEYS.BOOKING_AVAILABLE_SLOTS(venueId ?? '', resourceId ?? '', date ?? ''),
    queryFn: () =>
      bookingService.getAvailableSlots({ venueId: venueId!, resourceId: resourceId!, date: date! }),
    enabled: Boolean(venueId && resourceId && date),
  });
}

export function useRecommendedSlotsQuery(params?: EmptySlotFilter, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.RECOMMENDED_SLOTS(params as Record<string, unknown>),
    queryFn: () => bookingService.getRecommendedSlots(params),
    enabled,
  });
}

export function useOpenLobbiesQuery(params?: OpenLobbyFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.OPEN_LOBBIES(params as Record<string, unknown>),
    queryFn: () => bookingService.getOpenLobbies(params),
  });
}

export function useMyBookingsQuery(params?: BookingFilter & PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_BOOKINGS(params as Record<string, unknown>),
    queryFn: () => bookingService.getMyBookings(params),
    enabled,
  });
}

export function useBookingDetailQuery(bookingId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.BOOKING_DETAIL(bookingId ?? ''),
    queryFn: () => bookingService.getBookingById(bookingId!),
    enabled: Boolean(bookingId),
  });
}

export function useHoldBookingMutation() {
  return useDomainMutation({
    mutationFn: (payload: HoldBookingRequest) => bookingService.holdBooking(payload),
  });
}

export function useConfirmBookingPaymentMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ bookingId, idempotencyKey }: { bookingId: string; idempotencyKey?: string }) =>
      bookingService.confirmPayment(bookingId, idempotencyKey),
    successMessage: 'رزرو شما با موفقیت نهایی شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BOOKING_DETAIL(vars.bookingId) });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

export function useCancelBookingMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload?: CancelBookingRequest }) =>
      bookingService.cancelBooking(bookingId, payload),
    successMessage: 'رزرو لغو شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BOOKING_DETAIL(vars.bookingId) });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
      void queryClient.invalidateQueries({ queryKey: ['wallet', 'transactions'] });
    },
  });
}

export function useRescheduleBookingMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: RescheduleBookingRequest }) =>
      bookingService.rescheduleBooking(bookingId, payload),
    successMessage: 'زمان رزرو تغییر یافت.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BOOKING_DETAIL(vars.bookingId) });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
    },
  });
}

export function useJoinLobbyMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (bookingId: string) => bookingService.joinLobby(bookingId),
    successMessage: 'به لابی دنگی پیوستید.',
    onSuccess: (_, bookingId) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOBBY_DETAIL(bookingId) });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'open-lobbies'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
      void queryClient.invalidateQueries({ queryKey: ['wallet', 'transactions'] });
    },
  });
}

export function useLeaveLobbyMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (bookingId: string) => bookingService.leaveLobby(bookingId),
    successMessage: 'از لابی خارج شدید.',
    onSuccess: (_, bookingId) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LOBBY_DETAIL(bookingId) });
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'open-lobbies'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
      void queryClient.invalidateQueries({ queryKey: ['wallet', 'transactions'] });
    },
  });
}

export function useOperatorScheduleGridQuery(venueId?: string, date?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.OPERATOR_SCHEDULE_GRID(venueId ?? '', date ?? ''),
    queryFn: () => bookingService.getOperatorScheduleGrid(venueId!, date!),
    enabled: Boolean(venueId && date),
  });
}

export function useOperatorCheckInMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CheckInRequest) => bookingService.checkIn(payload),
    successMessage: 'پذیرش بازیکن انجام شد و سانس شروع گردید.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'floor-grid'] });
      void queryClient.invalidateQueries({ queryKey: ['operator', 'schedule-grid'] });
      queryClient.removeQueries({ queryKey: ['operator', 'session-by-resource'] });
    },
  });
}

export function useOperatorWalkInMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: WalkInBookingRequest) => bookingService.createWalkIn(payload),
    successMessage: 'پذیرش حضوری ثبت و سانس آغاز شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'floor-grid'] });
      void queryClient.invalidateQueries({ queryKey: ['operator', 'schedule-grid'] });
      queryClient.removeQueries({ queryKey: ['operator', 'session-by-resource'] });
    },
  });
}

export function useExtendSessionMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ sessionId, payload }: { sessionId: string; payload: ExtendSessionRequest }) =>
      bookingService.extendSession(sessionId, payload),
    successMessage: 'زمان سانس تمدید شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'floor-grid'] });
      void queryClient.invalidateQueries({ queryKey: ['operator', 'schedule-grid'] });
      queryClient.removeQueries({ queryKey: ['operator', 'session-by-resource'] });
    },
  });
}

export function useTerminateSessionEarlyMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ sessionId, reason }: { sessionId: string; reason?: string }) =>
      bookingService.terminateSessionEarly(sessionId, reason),
    successMessage: 'سانس با موفقیت پایان یافت و ایستگاه آزاد شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'floor-grid'] });
      void queryClient.invalidateQueries({ queryKey: ['operator', 'schedule-grid'] });
      queryClient.removeQueries({ queryKey: ['operator', 'session-by-resource'] });
    },
  });
}

export function useActiveResourceSessionQuery(resourceId?: string) {
  return useQuery({
    queryKey: ['operator', 'session-by-resource', resourceId ?? ''],
    queryFn: () => bookingService.getActiveSessionByResource(resourceId!),
    enabled: Boolean(resourceId),
    retry: false,
  });
}

