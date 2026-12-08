'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import type { useRescheduleBookingModal } from '@/hooks/pages/booking/useBookingTicketPage';
import { formatJalali, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { BookingResponse } from '@/types';

export interface RescheduleBookingModalProps {
  booking: BookingResponse;
  controller: ReturnType<typeof useRescheduleBookingModal>;
}

/**
 * X17 — تغییر زمان رزرو (Thin View)
 */
export function RescheduleBookingModal({
  booking,
  controller,
}: RescheduleBookingModalProps) {
  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تغییر زمان رزرو"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="text-start">
            <h2 className="text-lg font-extrabold text-hh-text">تغییر زمان رزرو</h2>
            <p className="hh-tabular text-xs text-hh-muted">
              رزرو تأییدشده / {booking.bookingNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <Card variant="raised" className="p-3.5 text-start">
            <p className="text-xs font-bold text-hh-text">زمان فعلی</p>
            <p className="mt-1 text-xs text-hh-muted">
              {booking.venueName} • {booking.resourceName}
            </p>
            <p className="hh-tabular mt-0.5 text-xs text-hh-cyan">
              {formatJalaliDateTime(booking.slotStart)}
            </p>
          </Card>

          <Select
            label="تاریخ جدید (شمسی)"
            value={controller.selectedDateIso}
            onChange={(e) => controller.setSelectedDateIso(e.target.value)}
            options={controller.dateOptions.map((d) => ({
              value: d.isoDate,
              label: d.labelFa,
            }))}
          />

          <Select
            label="سانس آزاد"
            placeholder={controller.isLoadingSlots ? 'در حال بارگذاری...' : 'انتخاب سانس'}
            value={controller.selectedSlot?.slotStart ?? ''}
            onChange={(e) => controller.setSelectedSlotStart(e.target.value)}
            options={controller.availableSlots.map((slot) => ({
              value: slot.slotStart,
              label: `${formatJalali(slot.slotStart, 'HH:mm')} تا ${formatJalali(slot.slotEnd, 'HH:mm')} (${toPersianDigits(slot.availableUnits)} آزاد)`,
            }))}
          />

          <div className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-bg/60 p-3 text-xs leading-6 text-hh-gold">
            ظرفیت، اختلاف قیمت و شرایط جابه‌جایی قبل از تأیید دوباره بررسی می‌شود.
          </div>

          <Button
            fullWidth
            size="lg"
            disabled={!controller.selectedSlot}
            isLoading={controller.isRescheduling}
            onClick={controller.confirmReschedule}
          >
            بررسی و تأیید تغییر زمان
          </Button>
        </div>
      </Card>
    </div>
  );
}

