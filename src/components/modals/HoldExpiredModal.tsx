'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { formatJalaliDateTime } from '@/lib/utils';
import type { BoostedEmptySlotResponse } from '@/types';

export interface HoldExpiredModalProps {
  isOpen: boolean;
  mode?: 'EXPIRED' | 'TAKEN';
  retryHref: string;
  alternativeSlots: BoostedEmptySlotResponse[];
  onClose?: () => void;
}

/**
 * X06 — مهلت رزرو تمام شد / تداخل همزمانی (Thin View)
 */
export function HoldExpiredModal({
  isOpen,
  mode = 'EXPIRED',
  retryHref,
  alternativeSlots,
  onClose,
}: HoldExpiredModalProps) {
  if (!isOpen) return null;

  const firstAlt = alternativeSlots[0] ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مهلت رزرو تمام شد"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="flex w-full max-w-md flex-col gap-4 rounded-[var(--radius-md)] border border-hh-border bg-hh-bg p-5">
        <h2 className="text-xl font-extrabold text-hh-text">مهلت رزرو تمام شد</h2>

        <Card className="border-hh-gold/40 p-4 text-center">
          <p className="text-lg font-extrabold text-hh-gold">
            {mode === 'TAKEN' ? 'سانس همین حالا رزرو شد' : 'این سانس دیگر هولد نیست'}
          </p>
          <p className="mt-2 text-xs leading-6 text-hh-muted">
            {mode === 'TAKEN'
              ? 'یک بازیکن دیگر زودتر این ظرفیت را رزرو کرد. سانس‌های آزاد زیر را ببین.'
              : '۱۰ دقیقهٔ پرداخت تمام شد و ظرفیت آزاد شده است. برای رزرو جدید زمان دیگری انتخاب کن.'}
          </p>
        </Card>

        <Link href={retryHref} onClick={onClose}>
          <Button fullWidth size="lg">
            انتخاب دوباره سانس
          </Button>
        </Link>

        {firstAlt ? (
          <Card className="flex flex-col gap-3 border-hh-red/35 p-4 text-start">
            <span className="text-sm font-bold text-hh-red">پیشنهاد جایگزین</span>
            <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-3.5 py-2.5 text-sm text-hh-text">
              {firstAlt.venueName} • {firstAlt.resourceName} •{' '}
              <span className="hh-tabular">{formatJalaliDateTime(firstAlt.slotStart)}</span>
            </div>
            <Link href={ROUTES.VENUE_BOOK(firstAlt.venueId)} onClick={onClose}>
              <Button fullWidth variant="primary">
                انتخاب سانس جایگزین
              </Button>
            </Link>
          </Card>
        ) : null}

        {onClose ? (
          <Button variant="ghost" size="sm" onClick={onClose}>
            بستن
          </Button>
        ) : null}
      </div>
    </div>
  );
}

