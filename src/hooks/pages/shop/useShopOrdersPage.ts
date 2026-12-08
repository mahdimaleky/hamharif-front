'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  useConfirmOrderDeliveryMutation,
  useDisputeStoreOrderMutation,
  useMyStoreOrdersQuery,
  usePayStoreOrderMutation,
} from '@/hooks/queries/useEventStoreQueries';
import { formatCountdownSeconds } from '@/lib/utils';
import type { StoreOrderResponse, StoreOrderStatusEnum } from '@/types';

export const STORE_ORDER_STATUS_META: Record<
  StoreOrderStatusEnum,
  { label: string; variant: 'green' | 'gold' | 'cyan' | 'pink' | 'red' | 'neutral' }
> = {
  PENDING_PAYMENT: { label: 'در انتظار پرداخت', variant: 'gold' },
  PAID: { label: 'محفوظ در امانت', variant: 'cyan' },
  PROCESSING: { label: 'در حال آماده‌سازی در امانت', variant: 'cyan' },
  DELIVERED: { label: 'تحویل‌شده • تایید ۴۸ ساعته', variant: 'gold' },
  COMPLETED: { label: 'تاییدشده و ثبت در کلکسیون', variant: 'green' },
  CANCELLED: { label: 'لغوشده', variant: 'neutral' },
  DISPUTED: { label: 'اختلاف باز', variant: 'red' },
  REFUNDED: { label: 'بازپرداخت‌شده به کیف پول', variant: 'pink' },
};

export function useShopOrdersPage() {
  const [page, setPage] = useState(0);
  const [disputingOrderId, setDisputingOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const ordersQuery = useMyStoreOrdersQuery({ page, size: 10 });
  const payMutation = usePayStoreOrderMutation();
  const confirmMutation = useConfirmOrderDeliveryMutation();
  const disputeMutation = useDisputeStoreOrderMutation();

  const orders = useMemo(() => ordersQuery.data?.content ?? [], [ordersQuery.data]);
  const totalPages = ordersQuery.data?.totalPages ?? 1;

  const isEscrowActive = useCallback((order: StoreOrderResponse) => {
    return (
      order.status === 'PAID' ||
      order.status === 'PROCESSING' ||
      order.status === 'DELIVERED'
    );
  }, []);

  const getAutoConfirmCountdown = useCallback(
    (autoCompleteAt?: string) => {
      if (!autoCompleteAt) return null;
      const targetMs = Date.parse(autoCompleteAt);
      if (Number.isNaN(targetMs)) return null;
      const seconds = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
      return {
        seconds,
        formatted: formatCountdownSeconds(seconds),
      };
    },
    [nowMs],
  );

  const handlePayOrder = useCallback(
    async (orderId: string) => {
      await payMutation.mutateAsync(orderId);
    },
    [payMutation],
  );

  const handleConfirmDelivery = useCallback(
    async (orderId: string) => {
      await confirmMutation.mutateAsync(orderId);
    },
    [confirmMutation],
  );

  const openDispute = useCallback((orderId: string) => {
    setDisputingOrderId(orderId);
    setDisputeReason('');
  }, []);

  const closeDispute = useCallback(() => {
    setDisputingOrderId(null);
    setDisputeReason('');
  }, []);

  const submitDispute = useCallback(async () => {
    if (!disputingOrderId || disputeReason.trim().length < 5) return;
    await disputeMutation.mutateAsync({
      orderId: disputingOrderId,
      payload: { disputeReason: disputeReason.trim() },
    });
    closeDispute();
  }, [closeDispute, disputeMutation, disputeReason, disputingOrderId]);

  return {
    page,
    setPage,
    totalPages,
    orders,
    isLoading: ordersQuery.isLoading,
    isEscrowActive,
    getAutoConfirmCountdown,
    payPending: payMutation.isPending,
    confirmPending: confirmMutation.isPending,
    disputePending: disputeMutation.isPending,
    disputingOrderId,
    disputeReason,
    setDisputeReason,
    handlePayOrder,
    handleConfirmDelivery,
    openDispute,
    closeDispute,
    submitDispute,
  };
}
