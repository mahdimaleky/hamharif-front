'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useFulfillMerchantOrderMutation,
  useMerchantOrdersQuery,
} from '@/hooks/queries/useEventStoreQueries';
import { toEnglishDigits } from '@/lib/utils';

export function useSellerOrdersPage() {
  const [page, setPage] = useState(0);
  const [fulfillingOrderId, setFulfillingOrderId] = useState<string | null>(null);
  const [shippingTrackingCode, setShippingTrackingCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  const ordersQuery = useMerchantOrdersQuery({ page, size: 15 });
  const fulfillMutation = useFulfillMerchantOrderMutation();

  const orders = useMemo(() => ordersQuery.data?.content ?? [], [ordersQuery.data]);
  const totalPages = ordersQuery.data?.totalPages ?? 1;

  const openFulfill = useCallback((orderId: string) => {
    setFulfillingOrderId(orderId);
    setShippingTrackingCode('');
    setDeliveryNotes('');
  }, []);

  const closeFulfill = useCallback(() => {
    setFulfillingOrderId(null);
    setShippingTrackingCode('');
    setDeliveryNotes('');
  }, []);

  const handleFulfillOrder = useCallback(async () => {
    if (!fulfillingOrderId) return;
    await fulfillMutation.mutateAsync({
      orderId: fulfillingOrderId,
      payload: {
        shippingTrackingCode: shippingTrackingCode.trim()
          ? toEnglishDigits(shippingTrackingCode.trim())
          : undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
      },
    });
    closeFulfill();
  }, [closeFulfill, deliveryNotes, fulfillMutation, fulfillingOrderId, shippingTrackingCode]);

  return {
    page,
    setPage,
    totalPages,
    orders,
    isLoading: ordersQuery.isLoading,
    fulfillingOrderId,
    shippingTrackingCode,
    setShippingTrackingCode,
    deliveryNotes,
    setDeliveryNotes,
    fulfillPending: fulfillMutation.isPending,
    openFulfill,
    closeFulfill,
    handleFulfillOrder,
  };
}

