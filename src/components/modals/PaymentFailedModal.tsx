'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { formatCountdownSeconds } from '@/lib/utils';

export interface PaymentFailedModalProps {
  isOpen: boolean;
  errorMessage: string | null;
  holdSecondsLeft: number;
  isWalletInsufficient: boolean;
  onRetryPayment: () => void;
  onCheckStatus: () => void;
  onClose?: () => void;
}

/**
 * X07 — پرداخت کامل نشد (Thin View)
 */
export function PaymentFailedModal({
  isOpen,
  errorMessage,
  holdSecondsLeft,
  isWalletInsufficient,
  onRetryPayment,
  onCheckStatus,
  onClose,
}: PaymentFailedModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="پرداخت کامل نشد"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-[var(--radius-md)] border border-hh-border bg-hh-bg p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-hh-text">پرداخت کامل نشد</h2>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-hh-muted hover:text-hh-text"
            >
              ✕
            </button>
          ) : null}
        </div>

        <Card className="border-hh-red/40 p-4 text-center">
          <p className="text-lg font-extrabold text-hh-red">رزرو هنوز تأیید نشده</p>
          <p className="mt-1.5 text-xs leading-6 text-hh-muted">
            {errorMessage || 'بازگشت از درگاه، به‌تنهایی به معنی پرداخت موفق نیست. نتیجهٔ تراکنش را بررسی کن.'}
          </p>
        </Card>

        {holdSecondsLeft > 0 ? (
          <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-4 py-2.5 text-xs">
            <span className="text-hh-muted">وضعیت رزرو</span>
            <span className="hh-tabular font-bold text-hh-gold">
              باقی‌مانده {formatCountdownSeconds(holdSecondsLeft)} • HOLD
            </span>
          </div>
        ) : null}

        <Button fullWidth size="lg" onClick={onRetryPayment}>
          تلاش مجدد تا پایان هولد
        </Button>

        <div className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-surface p-3 text-center text-xs leading-6 text-hh-gold">
          اگر وجه کسر شده، ابتدا استعلام پرداخت را انجام بده تا پرداخت تکراری ثبت نشود.
        </div>

        <Button fullWidth variant="secondary" onClick={onCheckStatus}>
          بررسی وضعیت پرداخت
        </Button>

        {isWalletInsufficient ? (
          <Link href={ROUTES.WALLET}>
            <Button fullWidth variant="outline">
              شارژ کیف پول
            </Button>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

