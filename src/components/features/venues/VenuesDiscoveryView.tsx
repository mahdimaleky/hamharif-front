'use client';

import { Navigation, Search, ShieldCheck, SlidersHorizontal, Star } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { VenueMap } from '@/components/shared/VenueMap';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { Input, Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useVenuesPage } from '@/hooks/pages/venues/useVenuesPage';
import { cn, formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type { EquipmentTypeEnum, PagedResponse, VenueSummaryResponse } from '@/types';

const EQUIPMENT_FILTER_OPTIONS: Array<{ value: EquipmentTypeEnum; label: string }> = [
  { value: 'PS5', label: 'PS5' },
  { value: 'PC', label: 'PC گیمینگ' },
  { value: 'FUTSAL_PITCH', label: 'فوتسال' },
  { value: 'PADEL_COURT', label: 'پدل' },
  { value: 'BILLIARD_TABLE', label: 'بیلیارد' },
  { value: 'BOARD_GAME_TABLE', label: 'بردگیم' },
];

export interface VenuesDiscoveryViewProps {
  initialVenues?: PagedResponse<VenueSummaryResponse>;
}

/**
 * M06 — جستجو و کشف مجموعه (Thin View)
 */
export function VenuesDiscoveryView({ initialVenues }: VenuesDiscoveryViewProps) {
  const {
    scope,
    handleScopeChange,
    viewMode,
    setViewMode,
    search,
    setSearch,
    selectedGameId,
    setSelectedGameId,
    selectedDistrictId,
    setSelectedDistrictId,
    selectedEquipmentType,
    setSelectedEquipmentType,
    closeToMetro,
    setCloseToMetro,
    isFamilyApproved,
    setIsFamilyApproved,
    happyHourActive,
    setHappyHourActive,
    nearMeEnabled,
    maxDistanceKm,
    setMaxDistanceKm,
    handleToggleNearMe,
    handleRequestLocation,
    userLocation,
    locationError,
    isLocating,
    showMoreFilters,
    setShowMoreFilters,
    clearFilters,
    activeCityName,
    isPlayerRole,
    games,
    districts,
    venues,
    pageNumber,
    totalPages,
    hasNext,
    isFirst,
    isLoading,
    nextPage,
    prevPage,
  } = useVenuesPage(initialVenues);

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">
              جستجو و کشف مجموعه
            </h1>
            <p className="text-sm text-hh-muted">
              حریف و زمین بازی نزدیک خودت را پیدا کن
            </p>
          </div>
          {!isPlayerRole ? (
            <Link href={ROUTES.VENUE_REGISTER}>
              <Button size="sm" variant="secondary">
                مجموعه‌دار هستید؟ ثبت سالن
              </Button>
            </Link>
          ) : null}
        </div>

        <Input
          label="جستجو"
          placeholder="نام مجموعه، کالا یا نام کاربری..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          startSlot={<Search className="h-4 w-4" />}
        />

        {/* Scope Tabs: مجموعه‌ها | فروشگاه | بازیکنان */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'VENUES', label: 'مجموعه‌ها' },
              { key: 'SHOP', label: 'فروشگاه' },
              { key: 'PLAYERS', label: 'بازیکنان' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleScopeChange(item.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                scope === item.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* View Switcher: فهرست | نقشه */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setViewMode('LIST')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2 text-xs font-semibold transition',
              viewMode === 'LIST'
                ? 'border-hh-purple/60 bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            فهرست
          </button>
          <button
            type="button"
            onClick={() => setViewMode('MAP')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2 text-xs font-semibold transition',
              viewMode === 'MAP'
                ? 'border-hh-purple/60 bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            نقشه
          </button>
        </div>

        {/* Quick Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFamilyApproved((v) => !v)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              isFamilyApproved
                ? 'border-hh-green/50 bg-hh-green/15 text-hh-green'
                : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
            )}
          >
            خانواده ✓
          </button>
          <button
            type="button"
            onClick={() => setHappyHourActive((v) => !v)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              happyHourActive
                ? 'border-hh-purple/50 bg-hh-purple/15 text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
            )}
          >
            ساعت خوش
          </button>
          <button
            type="button"
            onClick={() => setCloseToMetro((v) => !v)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              closeToMetro
                ? 'border-hh-cyan/50 bg-hh-cyan/15 text-hh-cyan'
                : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
            )}
          >
            نزدیک مترو
          </button>
          <button
            type="button"
            disabled={isLocating}
            onClick={() => void handleToggleNearMe()}
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60',
              nearMeEnabled
                ? 'border-hh-cyan/60 bg-hh-cyan/15 text-hh-cyan'
                : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
            )}
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{isLocating ? 'در حال مکان‌یابی...' : 'نزدیک‌ترین به من'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMoreFilters((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-hh-border bg-hh-surface px-3.5 py-1.5 text-xs font-semibold text-hh-muted hover:text-hh-text"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>بیشتر +</span>
          </button>
        </div>

        {nearMeEnabled ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-hh-muted">شعاع جستجو از موقعیت شما:</span>
            {([5, 10, 25, 50] as const).map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setMaxDistanceKm(km)}
                className={cn(
                  'hh-tabular rounded-full border px-3 py-1 text-[11px] font-bold transition',
                  maxDistanceKm === km
                    ? 'border-hh-cyan bg-hh-cyan/15 text-hh-cyan'
                    : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
                )}
              >
                تا {toPersianDigits(km)} کیلومتر
              </button>
            ))}
          </div>
        ) : null}

        {locationError ? (
          <p className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 px-3 py-2 text-xs text-hh-gold">
            {locationError}
          </p>
        ) : null}

        {showMoreFilters ? (
          <Card className="grid gap-3 p-4 sm:grid-cols-3">
            <Select
              label="بازی"
              placeholder="همه بازی‌ها"
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
            />
            <Select
              label="نوع تجهیز"
              placeholder="همه تجهیزات"
              value={selectedEquipmentType}
              onChange={(e) => setSelectedEquipmentType(e.target.value as EquipmentTypeEnum | '')}
              options={EQUIPMENT_FILTER_OPTIONS}
            />
            <Select
              label={`منطقه (${activeCityName})`}
              placeholder="همه مناطق"
              value={selectedDistrictId}
              onChange={(e) => setSelectedDistrictId(e.target.value)}
              options={districts.map((d) => ({ value: d.id, label: d.name }))}
            />
          </Card>
        ) : null}

        {/* Results */}
        {isLoading ? (
          <CardListSkeleton count={4} />
        ) : venues.length === 0 ? (
          <EmptyState
            actionLabel="پاک‌کردن فیلترها"
            onAction={clearFilters}
          />
        ) : viewMode === 'MAP' ? (
          <Card className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-hh-text">
                نقشه و نمای مکانی مجموعه‌ها ({nearMeEnabled ? 'اطراف شما' : activeCityName})
              </span>
              <Badge variant="cyan" className="hh-tabular">
                {toPersianDigits(venues.length)} مجموعه
              </Badge>
            </div>
            <VenueMap
              venues={venues}
              userLocation={userLocation}
              isLocatingUser={isLocating}
              onRequestUserLocation={() => void handleRequestLocation()}
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {venues.map((venue, index) => (
              <Link key={venue.id} href={ROUTES.VENUE_DETAIL(venue.id)} className="block">
                <ImageCard
                  title={venue.name}
                  subtitle={[
                    venue.metroStationName ? `مترو ${venue.metroStationName}` : venue.districtName,
                    venue.slotDurationMinutes
                      ? `${toPersianDigits(venue.slotDurationMinutes)} دقیقه`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                  imageUrl={
                    venue.primaryAttachmentUrl ||
                    (index % 2 === 0 ? '/images/venue-gaming.png' : '/images/venue-futsal.png')
                  }
                  badge={
                    <div className="flex flex-wrap gap-1.5">
                      {venue.isFamilyApproved ? (
                        <Badge variant="green">
                          <ShieldCheck className="h-3 w-3" />
                          نشان خانواده
                        </Badge>
                      ) : null}
                      {venue.happyHourEnabled && venue.happyHourDiscountPercent ? (
                        <Badge variant="purple" className="hh-tabular">
                          ساعت خوش {toPersianDigits(venue.happyHourDiscountPercent)}٪
                        </Badge>
                      ) : null}
                    </div>
                  }
                  footer={
                    <div className="flex items-center justify-between text-xs">
                      <span className="hh-tabular font-bold text-hh-text">
                        {venue.minHourlyRateIrr
                          ? `هر ساعت از ${formatCurrencyIrr(venue.minHourlyRateIrr, { unit: 'IRR' })}`
                          : 'مشاهده تعرفه‌ها'}
                      </span>
                      <span className="hh-tabular inline-flex items-center gap-1 text-hh-gold">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {toPersianDigits((venue.ratingAverage ?? 4.8).toFixed(1))}
                        {venue.distanceKm ? ` • ${toPersianDigits(venue.distanceKm.toFixed(1))} کیلومتر` : ''}
                      </span>
                    </div>
                  }
                />
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {venues.length > 0 && totalPages > 1 ? (
          <div className="flex items-center justify-center gap-4 pt-2">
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

        <p className="text-center text-xs text-hh-muted">
          شهر فعال: {activeCityName} • انتخاب دستی شهر از بخش اعلان‌ها و تنظیمات محیط کاری
        </p>
      </div>
    </PlayerShell>
  );
}

