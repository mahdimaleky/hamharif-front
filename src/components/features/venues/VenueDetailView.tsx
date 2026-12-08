'use client';

import { ArrowUpRight, MapPin, MessageCircle, ShieldCheck, Star } from 'lucide-react';
import Link from 'next/link';

import { VenueReviewModal } from '@/components/modals/VenueReviewModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { VenueMap } from '@/components/shared/VenueMap';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { useVenueDetailPage } from '@/hooks/pages/venues/useVenueDetailPage';
import { cn, formatCurrencyIrr, formatJalali, toPersianDigits } from '@/lib/utils';
import type { VenueResponse } from '@/types';

export interface VenueDetailViewProps {
  venueId: string;
  initialVenue: VenueResponse | null;
}

/**
 * M07 — پروفایل مجموعه (Thin View)
 */
export function VenueDetailView({ venueId, initialVenue }: VenueDetailViewProps) {
  const {
    venue,
    activeTab,
    setActiveTab,
    equipmentTypes,
    selectedEquipment,
    setSelectedEquipment,
    filteredResources,
    venueGames,
    availableSlots,
    happyHour,
    reviews,
    venuePosts,
    directionsUrl,
    isInitiatingChat,
    handleOpenChat,
    reviewModal,
  } = useVenueDetailPage(venueId, initialVenue);

  if (!venue) {
    return (
      <PlayerShell>
        <EmptyState
          title="مجموعه پیدا نشد"
          description="ممکن است این مجموعه غیرفعال شده یا آدرس آن تغییر کرده باشد."
        />
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">{venue.name}</h1>
          <p className="text-xs text-hh-muted sm:text-sm">
            {[venue.districtName, venue.address, venue.metroStationName ? `مترو ${venue.metroStationName}` : null]
              .filter(Boolean)
              .join(' • ')}
          </p>
        </div>

        {/* Cover Hero */}
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={venue.primaryAttachmentUrl || '/images/venue-gaming.png'}
            alt={venue.name}
            className="h-56 w-full object-cover sm:h-72"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-5 text-start">
            <div className="flex flex-wrap items-center gap-2">
              {venue.isFamilyApproved ? (
                <Badge variant="green">
                  <ShieldCheck className="h-3 w-3" />
                  خانواده ✓
                </Badge>
              ) : null}
              <Badge variant="gold" className="hh-tabular">
                <Star className="h-3 w-3 fill-current" />
                {toPersianDigits((venue.ratingAverage ?? 4.8).toFixed(1))} از{' '}
                {toPersianDigits(venue.totalReviews ?? 0)} نظر
              </Badge>
            </div>
            <h2 className="text-xl font-extrabold text-hh-text">{venue.name}</h2>
          </div>
        </div>

        {/* Tabs: معرفی | تجهیزات | نظرات */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'ABOUT', label: 'معرفی' },
              { key: 'RESOURCES', label: 'تجهیزات' },
              { key: 'REVIEWS', label: 'نظرات' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                activeTab === tab.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Happy Hour Banner */}
        {happyHour && happyHour.isEnabled ? (
          <Card className="border-hh-green/40 px-4 py-3 text-center text-xs font-semibold text-hh-green sm:text-sm">
            ساعت خوش{' '}
            {happyHour.startTime && happyHour.endTime
              ? `${toPersianDigits(happyHour.startTime.slice(0, 5))}–${toPersianDigits(happyHour.endTime.slice(0, 5))}`
              : 'امروز'}{' '}
            • {toPersianDigits(happyHour.discountPercentage ?? 20)}٪ تخفیف + امتیاز وفاداری ۲×
          </Card>
        ) : null}

        {/* Tab Content */}
        {activeTab === 'ABOUT' ? (
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-lg font-extrabold text-hh-text">تجربه بازی، یک سطح بالاتر</h2>
              <p className="text-sm leading-7 text-hh-muted">
                {venue.description || 'مجموعه مجهز بازی و رقابت با امکان رزرو آنلاین و برگزاری مسابقه.'}
              </p>

              {venue.amenities.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {venue.amenities.map((amenity) => (
                    <Badge key={amenity.code} variant="neutral">
                      {amenity.nameFa}
                    </Badge>
                  ))}
                </div>
              ) : null}

              {venueGames.length > 0 ? (
                <div className="flex flex-col gap-2 border-t border-hh-border pt-3">
                  <span className="text-xs font-bold text-hh-text">بازی‌های پشتیبانی‌شده</span>
                  <div className="flex flex-wrap gap-2">
                    {venueGames.map((vg) => (
                      <Badge key={vg.gameId} variant="purple">
                        {vg.gameTitleFa || vg.gameTitle}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {availableSlots.length > 0 ? (
                <div className="flex flex-col gap-2 border-t border-hh-border pt-3">
                  <span className="text-xs font-bold text-hh-text">سانس‌های آزاد امروز</span>
                  <div className="flex flex-wrap gap-2">
                    {availableSlots.slice(0, 6).map((slot) => (
                      <Badge key={`${slot.startTime}-${slot.endTime}`} variant="cyan" className="hh-tabular">
                        {toPersianDigits(slot.startTime.slice(0, 5))} تا{' '}
                        {toPersianDigits(slot.endTime.slice(0, 5))} ({toPersianDigits(slot.availableCapacity)} آزاد)
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hh-border pt-3 text-xs">
                <span className="text-hh-muted">ساعت کاری</span>
                <span className="hh-tabular font-bold text-hh-text">
                  {venue.openingTime && venue.closingTime
                    ? `${toPersianDigits(venue.openingTime.slice(0, 5))} تا ${toPersianDigits(venue.closingTime.slice(0, 5))}`
                    : '۱۲:۰۰ تا ۲۴:۰۰'}
                </span>
              </div>
            </Card>

            {venue.latitude !== undefined && venue.longitude !== undefined ? (
              <Card className="flex flex-col gap-3 p-4">
                <h3 className="text-sm font-bold text-hh-text">موقعیت مجموعه روی نقشه</h3>
                <VenueMap
                  venues={[venue]}
                  initialZoom={15}
                  heightClassName="h-64"
                />
              </Card>
            ) : null}

            {venuePosts.length > 0 ? (
              <Card className="flex flex-col gap-3 p-5">
                <h3 className="text-sm font-bold text-hh-text">اطلاعیه‌ها و پست‌های مجموعه</h3>
                {venuePosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs leading-6"
                  >
                    <p className="text-hh-text">{post.content}</p>
                    <span className="hh-tabular text-[10px] text-hh-muted">
                      {formatJalali(post.createdAt)}
                    </span>
                  </div>
                ))}
              </Card>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'RESOURCES' ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedEquipment('ALL')}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold',
                  selectedEquipment === 'ALL'
                    ? 'border-hh-purple bg-hh-raised text-hh-purple'
                    : 'border-hh-border bg-hh-surface text-hh-muted',
                )}
              >
                همه
              </button>
              {equipmentTypes.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  onClick={() => setSelectedEquipment(eq)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold',
                    selectedEquipment === eq
                      ? 'border-hh-purple bg-hh-raised text-hh-purple'
                      : 'border-hh-border bg-hh-surface text-hh-muted',
                  )}
                >
                  {eq}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredResources.map((res) => (
                <Card key={res.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-hh-text">{res.name}</span>
                    <Badge variant={res.status === 'ACTIVE' ? 'green' : 'gold'}>
                      {res.equipmentType}
                    </Badge>
                  </div>
                  <p className="hh-tabular text-xs text-hh-muted">
                    ظرفیت: {toPersianDigits(res.minCapacity)} تا {toPersianDigits(res.maxCapacity)} نفر •{' '}
                    {toPersianDigits(res.effectiveBookableUnits)} واحد فعال
                  </p>
                  <p className="hh-tabular text-sm font-bold text-hh-cyan">
                    {formatCurrencyIrr(res.baseHourlyRateIrr, { unit: 'IRR' })} / ساعت
                  </p>
                </Card>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'REVIEWS' ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-hh-text">تجربه بازیکنان</h2>
              <Button size="sm" variant="secondary" onClick={reviewModal.openModal}>
                ثبت نظر و امتیاز
              </Button>
            </div>

            {reviews.length === 0 ? (
              <EmptyState
                title="هنوز نظری ثبت نشده است"
                description="اولین نفری باش که تجربه بازی در این مجموعه را ثبت می‌کند."
                actionLabel="ثبت تجربه"
                onAction={reviewModal.openModal}
              />
            ) : (
              reviews.map((review) => (
                <Card key={review.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between">
                    <span className="hh-tabular inline-flex items-center gap-1 text-xs font-bold text-hh-gold">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {toPersianDigits(review.overallRating.toFixed(1))}
                    </span>
                    <span className="hh-tabular text-xs text-hh-muted">
                      {formatJalali(review.createdAt)}
                    </span>
                  </div>
                  {review.comment ? (
                    <p className="text-sm text-hh-text">{review.comment}</p>
                  ) : null}
                  {review.venueReply ? (
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs text-hh-muted">
                      <span className="font-bold text-hh-purple">پاسخ مجموعه: </span>
                      {review.venueReply}
                    </div>
                  ) : null}
                </Card>
              ))
            )}
          </div>
        ) : null}

        {/* Primary Book CTA + Directions & Chat */}
        <Link href={ROUTES.VENUE_BOOK(venue.id)}>
          <Button fullWidth size="lg">
            انتخاب سانس
          </Button>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-hh-purple">
          {directionsUrl ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>مسیریابی</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}

          <button
            type="button"
            disabled={isInitiatingChat}
            onClick={handleOpenChat}
            className="inline-flex items-center gap-1 hover:underline disabled:opacity-50"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{isInitiatingChat ? 'در حال اتصال...' : 'گفت‌وگو با مجموعه'}</span>
          </button>

          <button
            type="button"
            onClick={reviewModal.openModal}
            className="text-hh-cyan hover:underline"
          >
            ثبت تجربه و امتیاز
          </button>
        </div>

        <VenueReviewModal controller={reviewModal} />
      </div>
    </PlayerShell>
  );
}

