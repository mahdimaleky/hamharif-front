'use client';

import { Check, Minus, Plus } from 'lucide-react';

import { HoldExpiredModal } from '@/components/modals/HoldExpiredModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useVenueBookPage } from '@/hooks/pages/venues/useVenueBookPage';
import { cn, formatCurrencyIrr, formatJalali, toPersianDigits } from '@/lib/utils';

export interface VenueBookViewProps {
  venueId: string;
}

/**
 * M08 — انتخاب سانس و قفل ۱۰ دقیقه‌ای (Thin View)
 */
export function VenueBookView({ venueId }: VenueBookViewProps) {
  const {
    venue,
    isLoadingVenue,
    equipmentTypes,
    effectiveEquipment,
    setSelectedEquipment,
    filteredResources,
    effectiveResource,
    setSelectedResourceId,
    dateOptions,
    selectedDateIso,
    setSelectedDateIso,
    slots,
    isLoadingSlots,
    selectedSlot,
    setSelectedSlotStart,
    happyHourSuggestedSlot,
    playerCount,
    incrementPlayers,
    decrementPlayers,
    isOpenLobby,
    setIsOpenLobby,
    openSlotsCount,
    setOpenSlotsCount,
    isHolding,
    handleHoldSlot,
    fieldErrors,
    formError,
    slotTakenConflict,
    setSlotTakenConflict,
    alternativeSlots,
  } = useVenueBookPage(venueId);

  if (isLoadingVenue) {
    return (
      <PlayerShell>
        <CardListSkeleton count={2} />
      </PlayerShell>
    );
  }

  if (!venue) {
    return (
      <PlayerShell>
        <EmptyState
          title="مجموعه پیدا نشد"
          description="امکان دریافت اطلاعات این مجموعه وجود ندارد."
        />
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">انتخاب سانس</h1>
          <p className="text-sm text-hh-muted">
            {venue.name} • انتخاب منبع، زمان و ظرفیت
          </p>
        </div>

        {/* Equipment Type Tabs */}
        {equipmentTypes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {equipmentTypes.map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => setSelectedEquipment(eq)}
                className={cn(
                  'flex-1 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs font-bold transition sm:text-sm',
                  effectiveEquipment === eq
                    ? 'border-hh-purple bg-hh-raised text-hh-purple'
                    : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
                )}
              >
                {eq}
              </button>
            ))}
          </div>
        ) : null}

        {/* Resource Selector */}
        <Select
          label="دستگاه و ظرفیت"
          value={effectiveResource?.id ?? ''}
          onChange={(e) => setSelectedResourceId(e.target.value)}
          error={fieldErrors.resourceId}
          options={filteredResources.map((r) => ({
            value: r.id,
            label: `${r.name} (${r.resourceNumber}) • حداکثر ${toPersianDigits(r.maxCapacity)} نفر`,
          }))}
        />

        {/* Jalali Date Selector (maps to Gregorian YYYY-MM-DD for API) */}
        <Select
          label="تاریخ شمسی"
          value={selectedDateIso}
          onChange={(e) => setSelectedDateIso(e.target.value)}
          options={dateOptions.map((d) => ({ value: d.isoDate, label: d.labelFa }))}
        />

        {/* Available Slots Grid */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-hh-muted">بازه‌های زمانی آزاد</span>
          {isLoadingSlots ? (
            <CardListSkeleton count={3} />
          ) : slots.length === 0 ? (
            <Card className="p-4 text-center text-xs text-hh-muted">
              برای این تاریخ سانس آزادی ثبت نشده است.
            </Card>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {slots.map((slot) => {
                const isSelected = selectedSlot?.slotStart === slot.slotStart;
                const timeLabel = formatJalali(slot.slotStart, 'HH:mm');
                return (
                  <button
                    key={slot.slotStart}
                    type="button"
                    disabled={!slot.isAvailable}
                    onClick={() => setSelectedSlotStart(slot.slotStart)}
                    className={cn(
                      'hh-tabular flex items-center justify-center gap-1 rounded-[var(--radius-sm)] border py-3 text-sm font-bold transition',
                      !slot.isAvailable
                        ? 'cursor-not-allowed border-hh-border/50 bg-hh-surface/40 text-hh-muted/40 line-through'
                        : isSelected
                          ? 'border-hh-purple bg-hh-raised text-hh-purple'
                          : 'border-hh-border bg-hh-surface text-hh-text hover:border-hh-purple/50',
                    )}
                  >
                    <span>{timeLabel}</span>
                    {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Slot Duration Summary */}
        {selectedSlot ? (
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-xs font-medium text-hh-muted">مدت سانس</span>
            <div className="hh-tabular rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-4 py-3 text-sm font-semibold text-hh-text">
              {formatJalali(selectedSlot.slotStart, 'HH:mm')} تا{' '}
              {formatJalali(selectedSlot.slotEnd, 'HH:mm')} •{' '}
              {toPersianDigits(selectedSlot.availableUnits)} واحد آزاد
            </div>
          </div>
        ) : null}

        {/* Player Count Stepper */}
        <div className="flex flex-col gap-1.5 text-start">
          <span className="text-xs font-medium text-hh-muted">تعداد بازیکن</span>
          <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-4 py-2.5">
            <span className="hh-tabular text-sm font-bold text-hh-text">
              {toPersianDigits(playerCount)} نفر
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={decrementPlayers}
                aria-label="کاهش نفرات"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-hh-border bg-hh-bg text-hh-text hover:border-hh-purple"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={incrementPlayers}
                aria-label="افزایش نفرات"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-hh-border bg-hh-bg text-hh-text hover:border-hh-purple"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          {fieldErrors.playerCount ? (
            <p className="text-xs text-hh-red">{fieldErrors.playerCount}</p>
          ) : null}
        </div>

        {/* Booking Mode: Private vs Open Lobby */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setIsOpenLobby(false)}
            className={cn(
              'rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              !isOpenLobby
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            رزرو اختصاصی
          </button>
          <button
            type="button"
            onClick={() => setIsOpenLobby(true)}
            className={cn(
              'rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              isOpenLobby
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            لابی دنگی
          </button>
        </div>

        {isOpenLobby ? (
          <Select
            label="تعداد جایگاه باز لابی"
            value={String(openSlotsCount)}
            onChange={(e) => setOpenSlotsCount(Number(e.target.value))}
            error={fieldErrors.openSlotsCount}
            options={Array.from(
              { length: Math.max(1, (effectiveResource?.maxCapacity ?? 11) - 1) },
              (_, idx) => idx + 1,
            ).map((n) => ({
              value: String(n),
              label: `${toPersianDigits(n)} جایگاه باز`,
            }))}
          />
        ) : null}

        {/* Happy Hour Recommendation */}
        {happyHourSuggestedSlot ? (
          <button
            type="button"
            onClick={() => setSelectedSlotStart(happyHourSuggestedSlot.slotStart)}
            className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-surface px-4 py-3 text-center text-xs font-semibold text-hh-green transition hover:border-hh-green"
          >
            سانس پیشنهادی ساعت خوش:{' '}
            <span className="hh-tabular">
              {formatJalali(happyHourSuggestedSlot.slotStart, 'HH:mm')}
            </span>{' '}
            • امتیاز وفاداری ۲×
          </button>
        ) : null}

        {/* Price Summary + 10-Min Hold CTA */}
        <div className="flex items-center justify-between pt-1 text-sm">
          <span className="text-hh-muted">مبلغ سانس</span>
          <span className="hh-tabular text-base font-extrabold text-hh-text">
            {formatCurrencyIrr(
              selectedSlot?.payableAmountIrr ?? effectiveResource?.baseHourlyRateIrr ?? 0,
              { unit: 'IRR' },
            )}
          </span>
        </div>

        {formError ? (
          <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3 py-2 text-xs text-hh-red">
            {formError}
          </div>
        ) : null}

        <Button
          fullWidth
          size="lg"
          disabled={!selectedSlot}
          isLoading={isHolding}
          onClick={handleHoldSlot}
        >
          قفل سانس برای ۱۰ دقیقه
        </Button>

        <p className="text-center text-xs text-hh-muted">
          با قفل سانس، ظرفیت تا پایان مهلت پرداخت برای شما نگه داشته می‌شود.
        </p>

        <HoldExpiredModal
          isOpen={slotTakenConflict}
          mode="TAKEN"
          retryHref={ROUTES.VENUE_BOOK(venueId)}
          alternativeSlots={alternativeSlots}
          onClose={() => setSlotTakenConflict(false)}
        />
      </div>
    </PlayerShell>
  );
}

