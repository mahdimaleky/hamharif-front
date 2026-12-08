'use client';

import { AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatCountdownSeconds } from '@/lib/utils';

export interface OtpErrorStateCardProps {
  hasError: boolean;
  isRateLimited: boolean;
  errorMessage: string | null;
  cooldownSecondsLeft: number;
  onEditNumber: () => void;
}

/**
 * X05 — کد تأیید معتبر نیست / محدودیت ارسال پیامک (Thin View)
 */
export function OtpErrorStateCard({
  hasError,
  isRateLimited,
  errorMessage,
  cooldownSecondsLeft,
  onEditNumber,
}: OtpErrorStateCardProps) {
  if (!hasError && !isRateLimited) return null;

  return (
    <div className="flex flex-col gap-3">
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-4 py-3 text-center text-sm text-hh-red"
        >
          {errorMessage}
        </div>
      ) : null}

      {isRateLimited ? (
        <Card className="flex flex-col gap-2 border-hh-gold/40 p-4 text-start">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-hh-gold">کمی صبر کن</span>
            <AlertTriangle className="h-4 w-4 text-hh-gold" />
          </div>
          <p className="text-xs leading-6 text-hh-muted">
            سقف ۳ درخواست در ۱۰ دقیقه تکمیل شده است. پس از پایان زمان اعلام‌شده دوباره تلاش کن.
          </p>
          {cooldownSecondsLeft > 0 ? (
            <p className="hh-tabular text-sm font-bold text-hh-gold">
              {formatCountdownSeconds(cooldownSecondsLeft)} تا امکان ارسال مجدد
            </p>
          ) : null}
          <Button variant="secondary" size="sm" onClick={onEditNumber} className="mt-1">
            ویرایش شماره
          </Button>
        </Card>
      ) : null}
    </div>
  );
}

