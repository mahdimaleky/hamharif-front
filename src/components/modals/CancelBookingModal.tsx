'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import type { useCancelBookingModal } from '@/hooks/pages/booking/useBookingTicketPage';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { BookingResponse } from '@/types';

export interface CancelBookingModalProps {
  booking: BookingResponse;
  controller: ReturnType<typeof useCancelBookingModal>;
}

/**
 * X12 — لغو و بازپرداخت رزرو (Thin View)
 */
export function CancelBookingModal({ booking, controller }: CancelBookingModalProps) {
  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="لغو و بازپرداخت رزرو"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <h2 className="text-lg font-extrabold text-hh-text">لغو و بازپرداخت رزرو</h2>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-4 py-3 text-xs text-hh-text">
            {booking.venueName} /{' '}
            <span className="hh-tabular">{formatJalaliDateTime(booking.slotStart)}</span> /{' '}
            <span className="hh-tabular">{booking.bookingNumber}</span>
          </div>

          {controller.cancelReceipt ? (
            <div className="flex flex-col gap-3">
              <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-start text-xs leading-6">
                <p className="font-bold text-hh-green">رزرو با موفقیت لغو شد</p>
                <p className="hh-tabular mt-1 text-hh-text">
                  مبلغ بازگشتی به کیف پول:{' '}
                  {formatCurrencyIrr(controller.cancelReceipt.refundAmountIrr, { unit: 'IRR' })}
                </p>
                <p className="hh-tabular text-hh-muted">
                  جریمه ({toPersianDigits(controller.cancelReceipt.penaltyPercentage)}٪):{' '}
                  {formatCurrencyIrr(controller.cancelReceipt.cancellationPenaltyIrr, {
                    unit: 'IRR',
                  })}
                </p>
              </div>
              <Link href={ROUTES.WALLET}>
                <Button fullWidth>مشاهده رسید بازگشت در کیف پول</Button>
              </Link>
            </div>
          ) : (
            <>
              <Card variant="raised" className="p-4 text-start">
                <p className="text-base font-bold text-hh-gold">قبل از لغو بررسی کن</p>
                <p className="mt-1.5 text-xs leading-6 text-hh-muted">
                  مبلغ پرداختی، جریمهٔ محاسبه‌شده (۲۰٪ در بازه کمتر از ۲ ساعت تا شروع سانس) و مبلغ قابل بازگشت به کیف پول هم‌حریف پس از لغو ثبت می‌شود.
                </p>
                <div className="mt-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-3.5 py-2.5 text-xs text-hh-text">
                  مقصد بازپرداخت: کیف پول هم‌حریف
                </div>
              </Card>

              <Input
                label="علت لغو (اختیاری)"
                placeholder="مثلاً تغییر برنامه..."
                value={controller.reason}
                onChange={(e) => controller.setReason(e.target.value)}
              />

              <Button
                fullWidth
                size="lg"
                variant="danger"
                isLoading={controller.isCancelling}
                onClick={controller.confirmCancel}
              >
                مشاهده جریمه و تأیید لغو
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}

