'use client';

import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { useBookingsListPage } from '@/hooks/pages/booking/useBookingTicketPage';
import { cn, formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { BookingStatusEnum } from '@/types';

const STATUS_MAP: Record<BookingStatusEnum, { label: string; variant: 'green' | 'cyan' | 'red' | 'gold' }> = {
  HELD: { label: 'در انتظار پرداخت / HELD', variant: 'gold' },
  CONFIRMED: { label: 'تأییدشده / CONFIRMED', variant: 'green' },
  CHECKED_IN: { label: 'پذیرش‌شده / CHECKED_IN', variant: 'cyan' },
  COMPLETED: { label: 'پایان‌یافته / COMPLETED', variant: 'cyan' },
  CANCELLED_BY_USER: { label: 'لغوشده / CANCELLED', variant: 'red' },
  FORCE_MAJEURE_CANCELLED: { label: 'لغوشده', variant: 'red' },
  NO_SHOW: { label: 'عدم حضور / NO_SHOW', variant: 'gold' },
  EXPIRED: { label: 'منقضی‌شده / EXPIRED', variant: 'red' },
};

/**
 * X19 — سوابق رزرو (Thin View)
 */
export function BookingsListView() {
  const {
    tab,
    setTab,
    bookings,
    isLoading,
    pageNumber,
    totalPages,
    isFirst,
    hasNext,
    nextPage,
    prevPage,
  } = useBookingsListPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">سوابق رزرو</h1>
          <p className="text-xs text-hh-muted">آینده / تاریخچه</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('UPCOMING')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
              tab === 'UPCOMING'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            آینده
          </button>
          <button
            type="button"
            onClick={() => setTab('HISTORY')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
              tab === 'HISTORY'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            تاریخچه
          </button>
        </div>

        {isLoading ? (
          <CardListSkeleton count={3} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="رزروی در این بخش وجود ندارد"
            description="از صفحه مجموعه‌ها می‌توانی سانس جدید رزرو کنی."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {bookings.map((b) => {
              const status = STATUS_MAP[b.status];
              return (
                <Card key={b.id} className="flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-hh-text">
                      {b.venueName} / <span className="hh-tabular">{b.bookingNumber}</span>
                    </h2>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-hh-muted">
                    <span className="hh-tabular">{formatJalaliDateTime(b.slotStart)}</span>
                    <span className="hh-tabular font-semibold text-hh-text">
                      {formatCurrencyIrr(b.payableAmountIrr, { unit: 'IRR' })}
                    </span>
                  </div>
                  <Link
                    href={
                      b.status === 'HELD'
                        ? ROUTES.CHECKOUT_DETAIL(b.id)
                        : ROUTES.BOOKING_DETAIL(b.id)
                    }
                  >
                    <Button fullWidth>
                      {b.status === 'HELD' ? 'تکمیل پرداخت' : 'مشاهده جزئیات و رسید'}
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-4">
            <Button variant="secondary" size="sm" disabled={isFirst} onClick={prevPage}>
              قبلی
            </Button>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(pageNumber + 1)} از {toPersianDigits(totalPages)}
            </span>
            <Button variant="secondary" size="sm" disabled={!hasNext} onClick={nextPage}>
              بعدی
            </Button>
          </div>
        ) : null}
      </div>
    </PlayerShell>
  );
}

