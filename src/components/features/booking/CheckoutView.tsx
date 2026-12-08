'use client';

import { ArrowUpRight, Check } from 'lucide-react';
import Link from 'next/link';

import { HoldExpiredModal } from '@/components/modals/HoldExpiredModal';
import { PaymentFailedModal } from '@/components/modals/PaymentFailedModal';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useCheckoutPage } from '@/hooks/pages/booking/useCheckoutPage';
import {
  cn,
  formatCountdownSeconds,
  formatCurrencyIrr,
  formatJalaliDateTime,
  toPersianDigits,
} from '@/lib/utils';

export interface CheckoutViewProps {
  bookingId: string;
}

/**
 * M09, X06, X07 — پرداخت رزرو با تایمر ۱۰ دقیقه‌ای (Thin View)
 */
export function CheckoutView({ bookingId }: CheckoutViewProps) {
  const {
    booking,
    cachedHold,
    isLoading,
    holdSecondsLeft,
    isHoldExpired,
    grossAmountIrr,
    discountAmountIrr,
    payableAmountIrr,
    walletBalanceIrr,
    isWalletInsufficient,
    paymentMethod,
    setPaymentMethod,
    voucherCode,
    setVoucherCode,
    voucherError,
    appliedVoucher,
    isCheckingVoucher,
    handleApplyVoucher,
    isProcessing,
    handlePayAndConfirm,
    paymentFailedError,
    clearPaymentFailedError,
    alternativeSlots,
  } = useCheckoutPage(bookingId);

  if (isLoading) {
    return (
      <PlayerShell>
        <CardListSkeleton count={2} />
      </PlayerShell>
    );
  }

  const venueName = cachedHold?.venueName ?? booking?.venueName ?? 'مجموعه هم‌حریف';
  const resourceName = cachedHold?.resourceName ?? booking?.resourceName ?? '';
  const progressPercent = Math.min(100, Math.round((holdSecondsLeft / 600) * 100));

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">پرداخت رزرو</h1>
          <p className="text-xs text-hh-muted">مرحله ۲ از ۳ • تسویه امن</p>
        </div>

        {/* 10-Minute Hold Countdown */}
        <Card className="flex flex-col gap-2.5 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-hh-muted">زمان باقی‌ماندهٔ هولد</span>
            <span className="hh-tabular text-base font-extrabold text-hh-gold">
              {formatCountdownSeconds(holdSecondsLeft)}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-hh-bg">
            <div
              className="h-full rounded-full bg-hh-purple transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-center text-xs text-hh-muted">
            پس از پایان زمان، ظرفیت آزاد می‌شود.
          </p>
        </Card>

        {/* Price Breakdown (IRR) */}
        <Card className="flex flex-col gap-3 p-5">
          <div className="text-start">
            <h2 className="text-base font-extrabold text-hh-text">
              {venueName} {resourceName ? `• ${resourceName}` : ''}
            </h2>
            {booking?.slotStart ? (
              <p className="hh-tabular mt-1 text-xs text-hh-muted">
                {formatJalaliDateTime(booking.slotStart)} •{' '}
                {toPersianDigits(booking.playerCount ?? 1)} نفر
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 border-t border-hh-border pt-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-hh-muted">قیمت اصلی</span>
              <span className="hh-tabular font-bold text-hh-text">
                {formatCurrencyIrr(grossAmountIrr, { unit: 'IRR' })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-hh-muted">تخفیف ساعت خوش</span>
              <span className="hh-tabular font-bold text-hh-green">
                {discountAmountIrr > 0
                  ? `${formatCurrencyIrr(discountAmountIrr, { unit: 'IRR' })}-`
                  : '۰ ریال'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-hh-muted">کارمزد</span>
              <span className="hh-tabular text-hh-text">۰ ریال</span>
            </div>
            <div className="flex items-center justify-between border-t border-hh-border pt-2">
              <span className="font-bold text-hh-text">مبلغ قابل پرداخت</span>
              <span className="hh-tabular text-base font-extrabold text-hh-cyan">
                {formatCurrencyIrr(payableAmountIrr, { unit: 'IRR' })}
              </span>
            </div>
          </div>
        </Card>

        {/* Voucher Code */}
        <div className="flex items-start gap-2">
          <Input
            label="کوپن تخفیف"
            placeholder="کد را وارد کنید"
            dir="ltr"
            className="text-end"
            value={voucherCode}
            onChange={(e) => setVoucherCode(e.target.value)}
            error={voucherError ?? undefined}
          />
          <Button
            variant="secondary"
            isLoading={isCheckingVoucher}
            onClick={handleApplyVoucher}
            className="mt-6 h-11 shrink-0"
          >
            اعمال
          </Button>
        </div>
        {appliedVoucher ? (
          <p className="text-xs text-hh-green">
            کوپن «{appliedVoucher.rewardTitle}» تأیید شد.
          </p>
        ) : null}

        {/* Payment Method Toggle */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPaymentMethod('WALLET')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              paymentMethod === 'WALLET'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            {paymentMethod === 'WALLET' ? <Check className="h-4 w-4" /> : null}
            <span>کیف پول</span>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('ONLINE_GATEWAY')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              paymentMethod === 'ONLINE_GATEWAY'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            {paymentMethod === 'ONLINE_GATEWAY' ? <Check className="h-4 w-4" /> : null}
            <span>درگاه بانکی</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-hh-muted">موجودی قابل استفاده</span>
          <span className="hh-tabular font-bold text-hh-text">
            {formatCurrencyIrr(walletBalanceIrr, { unit: 'IRR' })}
          </span>
        </div>

        <Button
          fullWidth
          size="lg"
          disabled={isHoldExpired}
          isLoading={isProcessing}
          onClick={handlePayAndConfirm}
        >
          پرداخت و تأیید رزرو
        </Button>

        <Card className="border-hh-gold/35 p-3 text-center text-xs text-hh-gold">
          در صورت نیاز به تأیید والد، رزرو تا پاسخ در انتظار می‌ماند.
        </Card>

        <Link
          href={ROUTES.BOOKINGS}
          className="inline-flex items-center justify-center gap-1 text-xs font-medium text-hh-purple hover:underline"
        >
          <span>مشاهده قوانین لغو و جریمه پیش از پرداخت</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        {/* X06 Hold Expired Modal */}
        <HoldExpiredModal
          isOpen={isHoldExpired}
          mode="EXPIRED"
          retryHref={ROUTES.VENUES}
          alternativeSlots={alternativeSlots}
        />

        {/* X07 Payment Failed Modal */}
        <PaymentFailedModal
          isOpen={Boolean(paymentFailedError)}
          errorMessage={paymentFailedError}
          holdSecondsLeft={holdSecondsLeft}
          isWalletInsufficient={isWalletInsufficient}
          onRetryPayment={handlePayAndConfirm}
          onCheckStatus={() => setPaymentMethod('ONLINE_GATEWAY')}
          onClose={clearPaymentFailedError}
        />
      </div>
    </PlayerShell>
  );
}

