'use client';

import { useCallback } from 'react';

import { useCancelSubscriptionMutation } from '@/hooks/queries/useBillingLoyaltyQueries';
import type { SubscriptionResponse, SubscriptionTargetEnum } from '@/types';

/**
 * X24 — مودال مدیریت و لغو اشتراک
 */
export function useSubscriptionManageModal(
  subscription: SubscriptionResponse | null,
  isOpen: boolean,
  onClose: () => void,
) {
  const targetType: SubscriptionTargetEnum = subscription?.targetType ?? 'PLAYER';
  const targetId = subscription?.targetId ?? '';
  const cancelMutation = useCancelSubscriptionMutation(targetType, targetId);

  const handleCancelSubscription = useCallback(async () => {
    if (!subscription) return;
    await cancelMutation.mutateAsync(subscription.id);
    onClose();
  }, [cancelMutation, onClose, subscription]);

  return {
    isOpen: isOpen && Boolean(subscription),
    subscription,
    isPending: cancelMutation.isPending,
    handleCancelSubscription,
    closeModal: onClose,
  };
}

