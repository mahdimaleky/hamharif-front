'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useCreateStoreOrderMutation,
  usePayStoreOrderMutation,
} from '@/hooks/queries/useEventStoreQueries';
import { useWalletQuery } from '@/hooks/queries/useBillingLoyaltyQueries';
import type { OrderDeliveryMethodEnum, ProductResponse, StoreOrderResponse } from '@/types';

/**
 * X14 — مودال خرید امن امانی (Escrow Checkout Sheet)
 */
export function useEscrowPurchaseModal(
  product: ProductResponse | null,
  isOpen: boolean,
  onClose: () => void,
) {
  const router = useRouter();
  const availableMethods = useMemo<OrderDeliveryMethodEnum[]>(() => {
    if (!product) return [];
    if (product.productType === 'DIGITAL_IN_GAME') return ['DIGITAL_DELIVERY'];
    const methods: OrderDeliveryMethodEnum[] = [];
    if (product.allowShipping) methods.push('SHIPPING');
    if (product.allowVenuePickup) methods.push('VENUE_PICKUP');
    if (methods.length === 0) methods.push('SHIPPING');
    return methods;
  }, [product]);

  const [selectedMethod, setSelectedMethod] = useState<OrderDeliveryMethodEnum | ''>('');
  const [quantity, setQuantity] = useState(1);
  const [buyerInGameUid, setBuyerInGameUid] = useState('');
  const [buyerInGameTag, setBuyerInGameTag] = useState('');
  const [buyerInGameRegion, setBuyerInGameRegion] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [createdOrder, setCreatedOrder] = useState<StoreOrderResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const walletQuery = useWalletQuery(isOpen);
  const createOrderMutation = useCreateStoreOrderMutation();
  const payOrderMutation = usePayStoreOrderMutation();

  const deliveryMethod = useMemo<OrderDeliveryMethodEnum>(() => {
    if (selectedMethod && availableMethods.includes(selectedMethod)) {
      return selectedMethod;
    }
    return availableMethods[0] ?? 'DIGITAL_DELIVERY';
  }, [availableMethods, selectedMethod]);

  const totalIrr = useMemo(
    () => (product ? product.effectivePriceIrr * quantity : 0),
    [product, quantity],
  );

  const walletBalanceIrr = walletQuery.data?.balanceIrr ?? 0;
  const hasSufficientBalance = walletBalanceIrr >= totalIrr;

  const handleSubmitAndPay = useCallback(async () => {
    if (!product) return;
    setValidationError(null);

    if (deliveryMethod === 'DIGITAL_DELIVERY' && !buyerInGameUid.trim() && !buyerInGameTag.trim()) {
      setValidationError('برای کالاهای دیجیتال، حداقل شناسه درون‌بازی (UID) یا تگ بازیکن الزامی است.');
      return;
    }

    if (deliveryMethod === 'SHIPPING' && shippingAddress.trim().length < 8) {
      setValidationError('لطفاً نشانی دقیق ارسال پستی را وارد کنید.');
      return;
    }

    const order = await createOrderMutation.mutateAsync({
      storeId: product.storeId,
      deliveryMethod,
      items: [{ productId: product.id, quantity }],
      buyerInGameUid: buyerInGameUid.trim() || undefined,
      buyerInGameTag: buyerInGameTag.trim() || undefined,
      buyerInGameRegion: buyerInGameRegion.trim() || undefined,
      shippingAddress: shippingAddress.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    const paidOrder = await payOrderMutation.mutateAsync(order.id);
    setCreatedOrder(paidOrder);
  }, [
    buyerInGameRegion,
    buyerInGameTag,
    buyerInGameUid,
    createOrderMutation,
    deliveryMethod,
    notes,
    payOrderMutation,
    product,
    quantity,
    shippingAddress,
  ]);

  const handleGoToOrders = useCallback(() => {
    setCreatedOrder(null);
    onClose();
    router.push(ROUTES.SHOP_ORDERS);
  }, [onClose, router]);

  return {
    isOpen,
    availableMethods,
    deliveryMethod,
    setDeliveryMethod: setSelectedMethod,
    quantity,
    setQuantity,
    buyerInGameUid,
    setBuyerInGameUid,
    buyerInGameTag,
    setBuyerInGameTag,
    buyerInGameRegion,
    setBuyerInGameRegion,
    shippingAddress,
    setShippingAddress,
    notes,
    setNotes,
    totalIrr,
    walletBalanceIrr,
    hasSufficientBalance,
    validationError,
    isPending: createOrderMutation.isPending || payOrderMutation.isPending,
    createdOrder,
    handleSubmitAndPay,
    handleGoToOrders,
    closeModal: onClose,
  };
}

