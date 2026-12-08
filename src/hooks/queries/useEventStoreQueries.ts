'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { eventService, storeService } from '@/services';
import type {
  CreateProductRequest,
  CreateStoreOrderRequest,
  CreateStoreRequest,
  DisputeOrderRequest,
  EventPeerFilter,
  FulfillOrderRequest,
  PageableParams,
  ProductFilter,
  PurchaseTicketsRequest,
  SendPeerMeetupInviteRequest,
  SpectatorEventFilter,
  StoreFilter,
  ValidateGateQrRequest,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= EVENTS =================
export function useEventsQuery(params?: SpectatorEventFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.EVENTS(params as Record<string, unknown>),
    queryFn: () => eventService.listEvents(params),
  });
}

export function useEventDetailQuery(eventId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.EVENT_DETAIL(eventId ?? ''),
    queryFn: () => eventService.getEventById(eventId!),
    enabled: Boolean(eventId),
  });
}

export function useMyEventTicketsQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_EVENT_TICKETS(params as Record<string, unknown>),
    queryFn: () => eventService.getMyTickets(params),
    enabled,
  });
}

export function useEventTicketPassQuery(ticketId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.EVENT_TICKET_PASS(ticketId ?? ''),
    queryFn: () => eventService.getTicketPass(ticketId!),
    enabled: Boolean(ticketId),
  });
}

export function useEventPeersQuery(
  eventId?: string,
  params?: EventPeerFilter,
  enabled = true,
) {
  return useQuery({
    queryKey: QUERY_KEYS.EVENT_PEERS(eventId ?? '', params as Record<string, unknown>),
    queryFn: () => eventService.getEventPeers(eventId!, params),
    enabled: Boolean(eventId) && enabled,
  });
}

export function useSendPeerMeetupInviteMutation(eventId: string) {
  return useDomainMutation({
    mutationFn: (payload: SendPeerMeetupInviteRequest) =>
      eventService.sendPeerMeetupInvite(eventId, payload),
    successMessage: 'دعوت‌نامه همتایابی حضوری در سالن ارسال شد.',
  });
}

export function usePurchaseEventTicketsMutation(eventId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: PurchaseTicketsRequest) => eventService.purchaseTickets(eventId, payload),
    successMessage: 'بلیت‌های رویداد با موفقیت صادر شدند.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EVENT_DETAIL(eventId) });
      void queryClient.invalidateQueries({ queryKey: ['events', 'tickets', 'my'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

export function useValidateGateQrMutation() {
  return useDomainMutation({
    mutationFn: (payload: ValidateGateQrRequest) => eventService.validateGateQr(payload),
  });
}

// ================= MARKETPLACE STORE =================
export function useStoresQuery(params?: StoreFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.STORES(params as Record<string, unknown>),
    queryFn: () => storeService.listStores(params),
  });
}

export function useProductsQuery(params?: ProductFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.PRODUCTS(params as Record<string, unknown>),
    queryFn: () => storeService.listProducts(params),
  });
}

export function useProductBySlugQuery(slug?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.PRODUCT_BY_SLUG(slug ?? ''),
    queryFn: () => storeService.getProductBySlug(slug!),
    enabled: Boolean(slug),
  });
}

export function useMyStoreOrdersQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_STORE_ORDERS(params as Record<string, unknown>),
    queryFn: () => storeService.getMyOrders(params),
    enabled,
  });
}

export function useStoreOrderByIdQuery(orderId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.STORE_ORDER_DETAIL(orderId ?? ''),
    queryFn: () => storeService.getOrderById(orderId!),
    enabled: Boolean(orderId),
  });
}

export function useCreateStoreOrderMutation() {
  return useDomainMutation({
    mutationFn: (payload: CreateStoreOrderRequest) => storeService.createOrder(payload),
  });
}

export function usePayStoreOrderMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (orderId: string) => storeService.payOrder(orderId),
    successMessage: 'پرداخت سفارش انجام شد و مبلغ در امانت هم‌حریف محفوظ است.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['store', 'orders', 'my'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

export function useConfirmOrderDeliveryMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (orderId: string) => storeService.confirmOrderDelivery(orderId),
    successMessage: 'تحویل تایید شد و آیتم در کلکسیون تاییدشده شما ثبت گردید.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['store', 'orders', 'my'] });
      void queryClient.invalidateQueries({ queryKey: ['players', 'me', 'collection'] });
    },
  });
}

export function useDisputeStoreOrderMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ orderId, payload }: { orderId: string; payload: DisputeOrderRequest }) =>
      storeService.disputeOrder(orderId, payload),
    successMessage: 'اختلاف سفارش ثبت شد و وجه امانی تا بررسی ادمین مسدود ماند.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['store', 'orders', 'my'] });
    },
  });
}

export function useMyStoreQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_STORE,
    queryFn: () => storeService.getMyStore(),
    enabled,
  });
}

export function useRegisterStoreMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateStoreRequest) => storeService.registerStore(payload),
    successMessage: 'درخواست ایجاد فروشگاه ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_STORE });
    },
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateProductRequest) => storeService.createProduct(payload),
    successMessage: 'محصول جدید به کاتالوگ فروشگاه اضافه شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useMerchantOrdersQuery(params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.MERCHANT_ORDERS(params as Record<string, unknown>),
    queryFn: () => storeService.getMerchantOrders(params),
  });
}

export function useFulfillMerchantOrderMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ orderId, payload }: { orderId: string; payload: FulfillOrderRequest }) =>
      storeService.fulfillOrder(orderId, payload),
    successMessage: 'ارسال سفارش ثبت شد و مهلت ۴۸ ساعته تایید خریدار آغاز گردید.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['stores', 'me', 'orders'] });
    },
  });
}

export function useMerchantLedgerQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.MERCHANT_LEDGER,
    queryFn: () => storeService.getMerchantLedger(),
  });
}

