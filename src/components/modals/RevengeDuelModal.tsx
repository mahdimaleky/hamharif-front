'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { useRevengeDuelModal } from '@/hooks/pages/modals/useRevengeDuelModal';
import { formatCountdownSeconds, toPersianDigits } from '@/lib/utils';
import type { MatchResponse } from '@/types';

export interface RevengeDuelModalProps {
  match: MatchResponse;
  controller: ReturnType<typeof useRevengeDuelModal>;
}

/**
 * X09 — فرصت دوئل انتقام (Thin View)
 */
export function RevengeDuelModal({ match, controller }: RevengeDuelModalProps) {
  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="فرصت دوئل انتقام"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="flex w-full max-w-md flex-col gap-4 rounded-[var(--radius-md)] border border-hh-border bg-hh-bg p-5 text-center">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-hh-text">فرصت دوئل انتقام</h2>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <Card className="p-5">
          <p className="text-2xl font-extrabold text-hh-purple">یک بازی دیگر؟</p>
          <p className="hh-tabular mt-2 text-xs text-hh-muted">
            نتیجه {toPersianDigits(match.scoreSide1 ?? 0)} : {toPersianDigits(match.scoreSide2 ?? 0)} • نتیجه قطعی شده است.
          </p>
        </Card>

        <div className="flex flex-col items-center gap-1">
          <span className="hh-tabular text-4xl font-extrabold text-hh-gold">
            {formatCountdownSeconds(controller.secondsLeft)}
          </span>
          <span className="text-xs text-hh-muted">تا پایان پیشنهاد انتقام</span>
        </div>

        <Card className="border-hh-green/35 p-3.5 text-xs leading-6 text-hh-green">
          پیشنهاد تخفیف ویژه این مسابقه پیش از پرداخت نمایش داده می‌شود.
        </Card>

        <Button
          fullWidth
          size="lg"
          disabled={!controller.isWindowActive}
          isLoading={controller.isSubmitting}
          onClick={controller.handleRequestRevenge}
        >
          درخواست دوئل انتقام
        </Button>

        <p className="text-xs text-hh-muted">
          این پیشنهاد فقط برای بازیکن شکست‌خورده فعال است و پس از ۳۰ دقیقه منقضی می‌شود.
        </p>
      </div>
    </div>
  );
}

