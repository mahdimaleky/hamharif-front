'use client';

import { MapPin } from 'lucide-react';
import Link from 'next/link';

import { CancelBookingModal } from '@/components/modals/CancelBookingModal';
import { RescheduleBookingModal } from '@/components/modals/RescheduleBookingModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { QrCard } from '@/components/shared/QrCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { useBookingTicketPage } from '@/hooks/pages/booking/useBookingTicketPage';
import { formatJalali, toPersianDigits } from '@/lib/utils';
import type { BookingStatusEnum } from '@/types';

const STATUS_LABEL: Record<BookingStatusEnum, { label: string; variant: 'green' | 'gold' | 'red' | 'cyan' }> = {
  HELD: { label: 'در انتظار پرداخت / HELD', variant: 'gold' },
  CONFIRMED: { label: 'تأییدشده / CONFIRMED', variant: 'green' },
  CHECKED_IN: { label: 'پذیرش‌شده / CHECKED_IN', variant: 'cyan' },
  COMPLETED: { label: 'پایان‌یافته / COMPLETED', variant: 'cyan' },
  CANCELLED_BY_USER: { label: 'لغوشده / CANCELLED', variant: 'red' },
  FORCE_MAJEURE_CANCELLED: { label: 'لغو مجموعه', variant: 'red' },
  NO_SHOW: { label: 'عدم حضور / NO_SHOW', variant: 'gold' },
  EXPIRED: { label: 'منقضی‌شده / EXPIRED', variant: 'red' },
};

export interface BookingDetailViewProps {
  bookingId: string;
}

/**
 * M10 — بلیت رزرو و QR پویا + لینک‌های تغییر زمان (X17) و لغو (X12) (Thin View)
 */
export function BookingDetailView({ bookingId }: BookingDetailViewProps) {
  const { booking, isLoading, directionsUrl, cancelModal, rescheduleModal } =
    useBookingTicketPage(bookingId);

  if (isLoading) {
    return (
      <PlayerShell>
        <CardListSkeleton count={2} />
      </PlayerShell>
    );
  }

  if (!booking) {
    return (
      <PlayerShell>
        <EmptyState title="رزرو پیدا نشد" description="شناسه رزرو معتبر نیست." />
      </PlayerShell>
    );
  }

  const badge = STATUS_LABEL[booking.status];
  const canModify = booking.status === 'CONFIRMED';
  const isInactive =
    booking.status === 'CANCELLED_BY_USER' ||
    booking.status === 'FORCE_MAJEURE_CANCELLED' ||
    booking.status === 'EXPIRED';

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">بلیت رزرو و QR</h1>
          <p className={booking.status === 'CONFIRMED' ? 'text-xs text-hh-green' : 'text-xs text-hh-muted'}>
            {booking.status === 'CONFIRMED'
              ? 'رزرو شما تأیید شد ✓'
              : `شماره رزرو: ${booking.bookingNumber}`}
          </p>
        </div>

        <Card className="flex flex-col items-center gap-4 p-5 text-center">
          <Badge variant={badge.variant}>{badge.label}</Badge>
          <div>
            <h2 className="text-xl font-extrabold text-hh-text">{booking.venueName}</h2>
            <p className="hh-tabular mt-1 text-xs text-hh-muted">
              {formatJalali(booking.slotStart, 'dd MMMM')} •{' '}
              {formatJalali(booking.slotStart, 'HH:mm')}–{formatJalali(booking.slotEnd, 'HH:mm')} •{' '}
              {booking.resourceName}
            </p>
          </div>

          {!isInactive ? (
            <QrCard
              value={booking.qrCodePayload || booking.qrToken || booking.bookingNumber}
              codeLabel={booking.bookingNumber}
              subtitle="پویا • تصویر ذخیره‌شده QR معتبر نیست"
              className="w-full border-0 bg-transparent p-0"
            />
          ) : (
            <div className="w-full rounded-[var(--radius-sm)] border border-hh-red/30 bg-hh-red/10 px-4 py-3 text-xs text-hh-red">
              این رزرو غیرفعال شده است و کد ورود QR اعتبار ندارد.
            </div>
          )}

          <div className="flex w-full items-center justify-between border-t border-hh-border pt-3 text-xs">
            <span className="text-hh-muted">ظرفیت</span>
            <span className="hh-tabular font-bold text-hh-text">
              {toPersianDigits(booking.playerCount ?? booking.quantity)} نفر
            </span>
          </div>
        </Card>

        {directionsUrl ? (
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
            <Button fullWidth size="lg" startIcon={<MapPin className="h-4 w-4" />}>
              مسیریابی تا مجموعه
            </Button>
          </a>
        ) : null}

        <div className="grid grid-cols-2 gap-2.5">
          <Link href={ROUTES.BOOKINGS}>
            <Button fullWidth variant="secondary">
              سوابق رزرو
            </Button>
          </Link>
          <Link href={ROUTES.PLAYER_HOME}>
            <Button fullWidth variant="outline">
              بازگشت به خانه
            </Button>
          </Link>
        </div>

        {canModify ? (
          <div className="flex items-center justify-center gap-6 text-xs font-semibold text-hh-purple">
            <button type="button" onClick={rescheduleModal.openModal} className="hover:underline">
              تغییر زمان
            </button>
            <button
              type="button"
              onClick={cancelModal.openModal}
              className="text-hh-red hover:underline"
            >
              لغو رزرو و مشاهده جریمه
            </button>
          </div>
        ) : null}

        {!isInactive ? (
          <Card className="p-3.5 text-center text-xs text-hh-cyan">
            پس از اسکن معتبر توسط اپراتور مجموعه، وضعیت به «پذیرش‌شده» تغییر می‌کند.
          </Card>
        ) : null}

        <CancelBookingModal booking={booking} controller={cancelModal} />
        <RescheduleBookingModal booking={booking} controller={rescheduleModal} />
      </div>
    </PlayerShell>
  );
}

