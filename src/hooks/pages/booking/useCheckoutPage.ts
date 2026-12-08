'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  usePayBookingWithWalletMutation,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import {
  useBookingDetailQuery,
  useConfirmBookingPaymentMutation,
  useRecommendedSlotsQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { useWalletQuery } from '@/hooks/queries/useBillingLoyaltyQueries';
import { useCountdown } from '@/hooks/shared/useCountdown';
import {
  extractValidationErrors,
  generateUuid,
  resolveErrorMessage,
  resolveGatewayRedirectUrl,
} from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { ApiClientError } from '@/services/api-client';
import { billingService } from '@/services/billing.service';
import { loyaltyService } from '@/services/loyalty.service';
import type { HoldBookingResponse, LoyaltyVoucherResponse } from '@/types';

export type CheckoutPaymentMethod = 'WALLET' | 'ONLINE_GATEWAY';

function readCachedHold(bookingId: string): HoldBookingResponse | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(`hh_hold_${bookingId}`);
    return raw ? (JSON.parse(raw) as HoldBookingResponse) : null;
  } catch {
    return null;
  }
}

/**
 * M09, X06, X07 — پرداخت رزرو با تایمر هولد ۱۰ دقیقه‌ای و Idempotency-Key
 */
export function useCheckoutPage(bookingId: string) {
  const router = useRouter();
  const { showToast } = useToast();

  const [cachedHold] = useState<HoldBookingResponse | null>(() => readCachedHold(bookingId));
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('WALLET');
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [appliedVoucher, setAppliedVoucher] = useState<LoyaltyVoucherResponse | null>(null);
  const [isCheckingVoucher, setIsCheckingVoucher] = useState(false);
  const [isInitiatingGateway, setIsInitiatingGateway] = useState(false);
  const [paymentFailedError, setPaymentFailedError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => generateUuid());

  const bookingQuery = useBookingDetailQuery(bookingId);
  const walletQuery = useWalletQuery(true);
  const payWalletMutation = usePayBookingWithWalletMutation();
  const confirmMutation = useConfirmBookingPaymentMutation();
  const recommendedQuery = useRecommendedSlotsQuery({ maxResults: 3 });

  const booking = bookingQuery.data ?? null;

  const holdExpiresAt = useMemo(() => {
    if (cachedHold?.holdExpiresAt) return cachedHold.holdExpiresAt;
    if (booking?.createdAt) {
      const createdMs = Date.parse(booking.createdAt);
      if (!Number.isNaN(createdMs)) {
        return new Date(createdMs + 10 * 60 * 1000).toISOString();
      }
    }
    return null;
  }, [booking, cachedHold]);

  const countdown = useCountdown(holdExpiresAt);
  const isHoldExpired =
    booking?.status === 'EXPIRED' ||
    (holdExpiresAt !== null && countdown.isExpired && booking?.status !== 'CONFIRMED');

  const grossAmountIrr = cachedHold?.grossAmountIrr ?? booking?.grossAmountIrr ?? 0;
  const discountAmountIrr = cachedHold?.discountAmountIrr ?? booking?.discountAmountIrr ?? 0;
  const payableAmountIrr = cachedHold?.payableAmountIrr ?? booking?.payableAmountIrr ?? 0;
  const walletBalanceIrr = walletQuery.data?.balanceIrr ?? 0;
  const isWalletInsufficient =
    paymentMethod === 'WALLET' && walletBalanceIrr < payableAmountIrr;

  const handleApplyVoucher = useCallback(async () => {
    const trimmed = voucherCode.trim();
    setVoucherError(null);
    if (!trimmed) {
      setVoucherError('کد کوپن را وارد کنید.');
      return;
    }
    setIsCheckingVoucher(true);
    try {
      const voucher = await loyaltyService.getVoucherByCode(trimmed);
      if (voucher.status !== 'ACTIVE') {
        const msg = 'این کوپن منقضی یا مصرف شده است.';
        setVoucherError(msg);
        showToast(msg, { variant: 'warning' });
        return;
      }
      setAppliedVoucher(voucher);
      showToast(`کوپن «${voucher.rewardTitle}» معتبر است.`, { variant: 'success' });
    } catch (err) {
      const extracted = extractValidationErrors(err);
      const msg = extracted.code || extracted.voucherCode || resolveErrorMessage(err);
      setVoucherError(msg);
      showToast(msg, { variant: 'error' });
    } finally {
      setIsCheckingVoucher(false);
    }
  }, [showToast, voucherCode]);

  const handlePayAndConfirm = useCallback(async () => {
    if (isHoldExpired) return;
    setPaymentFailedError(null);

    if (paymentMethod === 'WALLET') {
      if (walletBalanceIrr < payableAmountIrr) {
        setPaymentFailedError('موجودی کیف پول کافی نیست؛ شارژ یا درگاه بانکی را انتخاب کن.');
        return;
      }
      try {
        await payWalletMutation.mutateAsync({ bookingId });
        router.push(ROUTES.BOOKING_DETAIL(bookingId));
      } catch (err) {
        if (err instanceof ApiClientError && err.errorCode === 'error.booking.hold_expired') {
          showToast(resolveErrorMessage(err), { variant: 'error' });
          return;
        }
        setPaymentFailedError(resolveErrorMessage(err));
      }
      return;
    }

    // Online Gateway
    setIsInitiatingGateway(true);
    try {
      const callbackUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}${ROUTES.CHECKOUT_CALLBACK}?bookingId=${encodeURIComponent(bookingId)}`
          : undefined;
      const initiated = await billingService.initiatePayment({
        transactionType: 'BOOKING_PAYMENT',
        amountIrr: payableAmountIrr,
        bookingId,
        callbackUrl,
        idempotencyKey,
      });

      if (initiated.paymentGatewayUrl && typeof window !== 'undefined') {
        window.location.assign(resolveGatewayRedirectUrl(initiated.paymentGatewayUrl));
        return;
      }

      // Fallback confirm if mock gateway skipped redirect
      await confirmMutation.mutateAsync({ bookingId, idempotencyKey });
      router.push(ROUTES.BOOKING_DETAIL(bookingId));
    } catch (err) {
      setPaymentFailedError(resolveErrorMessage(err));
    } finally {
      setIsInitiatingGateway(false);
    }
  }, [
    bookingId,
    confirmMutation,
    idempotencyKey,
    isHoldExpired,
    payWalletMutation,
    payableAmountIrr,
    paymentMethod,
    router,
    showToast,
    walletBalanceIrr,
  ]);

  return {
    booking,
    cachedHold,
    isLoading: bookingQuery.isLoading && !cachedHold,
    holdSecondsLeft: countdown.secondsLeft,
    isHoldExpired,
    grossAmountIrr,
    discountAmountIrr,
    payableAmountIrr,
    walletBalanceIrr,
    isWalletInsufficient,
    paymentMethod,
    setPaymentMethod,
    voucherCode,
    setVoucherCode: (v: string) => {
      setVoucherError(null);
      setVoucherCode(v);
    },
    voucherError,
    appliedVoucher,
    isCheckingVoucher,
    handleApplyVoucher,
    isProcessing: payWalletMutation.isPending || confirmMutation.isPending || isInitiatingGateway,
    handlePayAndConfirm,
    paymentFailedError,
    clearPaymentFailedError: () => setPaymentFailedError(null),
    alternativeSlots: recommendedQuery.data ?? [],
  };
}
