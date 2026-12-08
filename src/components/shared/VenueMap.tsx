'use client';

import {
  Crosshair,
  ExternalLink,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants';
import type { GeoCoords } from '@/hooks/shared/useGeolocation';
import { type MapVenueItem, useVenueMap } from '@/hooks/shared/useVenueMap';
import { cn, formatCurrencyIrr, toPersianDigits } from '@/lib/utils';

export interface VenueMapProps {
  venues: MapVenueItem[];
  userLocation?: GeoCoords | null;
  onRequestUserLocation?: () => void;
  isLocatingUser?: boolean;
  initialZoom?: number;
  heightClassName?: string;
}

/**
 * Interactive Lightweight Geo Map Component (Strictly Thin View).
 * Renders OpenStreetMap raster tiles over a dark cyber coordinate grid fallback,
 * clickable venue pins, live user GPS beacon, zoom/reset controls, and detail preview.
 */
export function VenueMap({
  venues,
  userLocation,
  onRequestUserLocation,
  isLocatingUser = false,
  initialZoom,
  heightClassName = 'h-80 sm:h-96',
}: VenueMapProps) {
  const {
    zoom,
    minZoom,
    maxZoom,
    pins,
    geoVenuesCount,
    totalVenuesCount,
    userPin,
    tiles,
    tilesBlocked,
    markTilesUnavailable,
    selectedPin,
    selectVenue,
    zoomIn,
    zoomOut,
    focusUserLocation,
    resetCenter,
  } = useVenueMap({ venues, userLocation, initialZoom });

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-[#0b1021]',
          heightClassName,
        )}
      >
        {/* Dark cyber grid backdrop (always visible if OSM tiles are offline/blocked) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(163, 106, 255, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.2) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* OpenStreetMap Web Mercator tiles with dark atmospheric blend */}
        {!tilesBlocked ? (
          <div className="pointer-events-none absolute inset-0 opacity-70 brightness-75 contrast-125 invert-[0.9] hue-rotate-180">
            {tiles.map((tile) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={tile.key}
                src={tile.url}
                alt=""
                onError={markTilesUnavailable}
                className="absolute select-none object-cover"
                style={{
                  left: `${tile.leftPercent}%`,
                  top: `${tile.topPercent}%`,
                  width: `${tile.widthPercent}%`,
                  height: `${tile.heightPercent}%`,
                }}
              />
            ))}
          </div>
        ) : null}

        {/* User Live Location Beacon */}
        {userPin &&
        userPin.xPercent >= -5 &&
        userPin.xPercent <= 105 &&
        userPin.yPercent >= -5 &&
        userPin.yPercent <= 105 ? (
          <div
            title="موقعیت فعلی شما"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${userPin.xPercent}%`, top: `${userPin.yPercent}%` }}
          >
            <span className="absolute -inset-2.5 animate-ping rounded-full bg-hh-cyan/40" />
            <span className="relative block h-3.5 w-3.5 rounded-full border-2 border-white bg-hh-cyan shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
          </div>
        ) : null}

        {/* Venue Pins */}
        {pins.map((pin) => {
          const isSelected = selectedPin?.venue.id === pin.venue.id;
          if (
            pin.xPercent < -5 ||
            pin.xPercent > 105 ||
            pin.yPercent < -5 ||
            pin.yPercent > 105
          ) {
            return null;
          }
          return (
            <button
              key={pin.venue.id}
              type="button"
              onClick={() => selectVenue(pin.venue)}
              aria-label={pin.venue.name}
              className="group absolute z-20 -translate-x-1/2 -translate-y-full transition-transform hover:scale-110"
              style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
            >
              <div
                className={cn(
                  'flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-lg backdrop-blur-md transition',
                  isSelected
                    ? 'border-hh-cyan bg-hh-purple text-white shadow-[0_0_20px_rgba(163,106,255,0.6)]'
                    : 'border-hh-border bg-hh-surface/95 text-hh-text group-hover:border-hh-purple',
                )}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-hh-cyan" />
                <span className="max-w-[110px] truncate">{pin.venue.name}</span>
              </div>
            </button>
          );
        })}

        {/* Top-Right Status Badge */}
        <div className="absolute start-3 top-3 z-20 flex flex-wrap items-center gap-2">
          <Badge variant="purple" className="hh-tabular backdrop-blur-md">
            {toPersianDigits(geoVenuesCount)} از {toPersianDigits(totalVenuesCount)} مجموعه روی نقشه
          </Badge>
          {tilesBlocked ? (
            <Badge variant="neutral" className="backdrop-blur-md">
              حالت شبکه مختصات آفلاین
            </Badge>
          ) : null}
        </div>

        {/* Bottom-End Map Controls */}
        <div className="absolute bottom-3 end-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label="بزرگنمایی نقشه"
            disabled={zoom >= maxZoom}
            onClick={zoomIn}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface/90 text-hh-text shadow backdrop-blur-md hover:border-hh-purple disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="کوچک‌نمایی نقشه"
            disabled={zoom <= minZoom}
            onClick={zoomOut}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface/90 text-hh-text shadow backdrop-blur-md hover:border-hh-purple disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          {onRequestUserLocation ? (
            <button
              type="button"
              aria-label="تمرکز روی موقعیت من"
              disabled={isLocatingUser}
              onClick={() => {
                if (userLocation) {
                  focusUserLocation();
                } else {
                  onRequestUserLocation();
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-hh-cyan/50 bg-hh-surface/90 text-hh-cyan shadow backdrop-blur-md hover:bg-hh-cyan/15 disabled:opacity-50"
            >
              <Crosshair className="h-4 w-4" />
            </button>
          ) : null}
          <button
            type="button"
            aria-label="بازنشانی نمای نقشه"
            onClick={resetCenter}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface/90 text-hh-muted shadow backdrop-blur-md hover:text-hh-text"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {geoVenuesCount === 0 ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-hh-bg/75 p-4 text-center">
            <p className="max-w-xs text-xs leading-6 text-hh-muted">
              برای مجموعه‌های این صفحه هنوز مختصات جغرافیایی (طول و عرض) ثبت نشده است. فهرست آدرس‌ها را در زیر مشاهده کنید.
            </p>
          </div>
        ) : null}
      </div>

      {/* Fallback address list when no venues have coordinates */}
      {geoVenuesCount === 0 && venues.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {venues.map((venue) => (
            <Link
              key={venue.id}
              href={ROUTES.VENUE_DETAIL(venue.id)}
              className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface/80 p-3 text-xs transition hover:border-hh-purple"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-hh-text">{venue.name}</p>
                <p className="truncate text-hh-muted">
                  {venue.address || venue.metroStationName || 'نشانی ثبت‌شده'}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-hh-cyan">مشاهده</span>
            </Link>
          ))}
        </div>
      ) : null}

      {/* Selected Venue Quick Card */}
      {selectedPin ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-hh-purple/40 bg-hh-surface/80 p-3.5 text-xs">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-hh-text">
                {selectedPin.venue.name}
              </span>
              {selectedPin.venue.isFamilyApproved ? (
                <Badge variant="green">
                  <ShieldCheck className="h-3 w-3" />
                  خانواده ✓
                </Badge>
              ) : null}
              {selectedPin.venue.ratingAverage ? (
                <Badge variant="gold" className="hh-tabular">
                  <Star className="h-3 w-3 fill-current" />
                  {toPersianDigits(selectedPin.venue.ratingAverage.toFixed(1))}
                </Badge>
              ) : null}
            </div>
            <p className="text-hh-muted">
              {selectedPin.venue.address || 'نشانی ثبت‌شده'}
              {selectedPin.venue.metroStationName
                ? ` • مترو ${selectedPin.venue.metroStationName}`
                : ''}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              {selectedPin.computedDistanceKm !== null ? (
                <span className="hh-tabular inline-flex items-center gap-1 font-bold text-hh-cyan">
                  <Navigation className="h-3 w-3" />
                  فاصله تقریبی: {toPersianDigits(selectedPin.computedDistanceKm.toFixed(1))} کیلومتر
                </span>
              ) : null}
              {selectedPin.venue.minHourlyRateIrr ? (
                <span className="hh-tabular font-bold text-hh-text">
                  از {formatCurrencyIrr(selectedPin.venue.minHourlyRateIrr, { unit: 'IRR' })} / ساعت
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedPin.venue.latitude !== undefined &&
            selectedPin.venue.longitude !== undefined ? (
              <a
                href={`https://maps.google.com/?q=${selectedPin.venue.latitude},${selectedPin.venue.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/70 px-3 py-2 text-xs font-semibold text-hh-cyan hover:border-hh-cyan"
              >
                <span>مسیریابی</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <Link href={ROUTES.VENUE_DETAIL(selectedPin.venue.id)}>
              <Button size="sm">مشاهده و رزرو</Button>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

