'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

import { ROUTES } from '@/constants';
import { useConfirmBookingPaymentMutation } from '@/hooks/queries/useVenueBookingQueries';
import { resolveErrorMessage } from '@/lib/utils';
import { billingService } from '@/services/billing.service';

export function useCheckoutCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const authority = searchParams.get('authority') ?? searchParams.get('Authority') ?? '';
  const statusParam = searchParams.get('status') ?? searchParams.get('Status') ?? '';
  const bookingId = searchParams.get('bookingId') ?? '';

  const confirmMutation = useConfirmBookingPaymentMutation();

  const verifyQuery = useQuery({
    queryKey: ['checkout', 'callback', authority, statusParam, bookingId],
    enabled: Boolean(authority),
    retry: false,
    queryFn: async () => {
      const result = await billingService.verifyPaymentCallback({
        authority,
        status: statusParam || undefined,
      });

      if (result.status === 'SUCCESS') {
        const targetBookingId = result.bookingId || bookingId;
        if (targetBookingId) {
          await confirmMutation.mutateAsync({
            bookingId: targetBookingId,
            idempotencyKey: authority,
          });
          router.replace(ROUTES.BOOKING_DETAIL(targetBookingId));
        } else {
          router.replace(ROUTES.WALLET);
        }
      }

      return result;
    },
  });

  const errorMessage = !authority
    ? 'شناسه تراکنش درگاه (Authority) دریافت نشد.'
    : verifyQuery.isError
      ? resolveErrorMessage(verifyQuery.error)
      : verifyQuery.data && verifyQuery.data.status !== 'SUCCESS'
        ? verifyQuery.data.message || 'پرداخت ناموفق بود یا توسط کاربر لغو شد.'
        : null;

  const retryVerify = useCallback(() => {
    void verifyQuery.refetch();
  }, [verifyQuery]);

  return {
    bookingId: verifyQuery.data?.bookingId || bookingId,
    isVerifying: Boolean(authority) && (verifyQuery.isLoading || verifyQuery.isFetching),
    verification: verifyQuery.data ?? null,
    errorMessage,
    retryVerify,
  };
}
