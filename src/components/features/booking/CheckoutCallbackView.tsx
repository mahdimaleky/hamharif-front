'use client';

import Link from 'next/link';

import { PaymentFailedModal } from '@/components/modals/PaymentFailedModal';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import { useCheckoutCallbackPage } from '@/hooks/pages/booking/useCheckoutCallbackPage';

/**
 * Payment Gateway Return Callback View (`X07` fallback if failed/cancelled) — Thin View.
 */
export function CheckoutCallbackView() {
  const { bookingId, isVerifying, errorMessage, retryVerify } = useCheckoutCallbackPage();

  return (
    <PlayerShell>
      {isVerifying ? (
        <div className="flex flex-col gap-4">
          <h1 className="text-xl font-extrabold text-hh-text">در حال استعلام نتیجه پرداخت...</h1>
          <CardListSkeleton count={1} />
        </div>
      ) : errorMessage ? (
        <div className="flex flex-col gap-4">
          <PaymentFailedModal
            isOpen
            errorMessage={errorMessage}
            holdSecondsLeft={0}
            isWalletInsufficient={false}
            onRetryPayment={retryVerify}
            onCheckStatus={retryVerify}
          />
          <Link href={bookingId ? ROUTES.CHECKOUT_DETAIL(bookingId) : ROUTES.WALLET}>
            <Button fullWidth variant="secondary">
              بازگشت به صفحه پرداخت
            </Button>
          </Link>
        </div>
      ) : null}
    </PlayerShell>
  );
}

