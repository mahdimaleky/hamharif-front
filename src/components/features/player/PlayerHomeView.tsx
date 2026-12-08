'use client';

import { Coins, ShieldCheck, Star, Store } from 'lucide-react';
import Link from 'next/link';

import { HomeSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HorizontalRail, ImageCard } from '@/components/ui/ImageCard';
import { ROUTES } from '@/constants';
import { usePlayerHomePage } from '@/hooks/pages/player/usePlayerHomePage';
import {
  formatCountdownSeconds,
  formatCurrencyIrr,
  formatJalaliDateTime,
  toPersianDigits,
} from '@/lib/utils';

/**
 * M04 (Mobile) & R02 (Desktop 3-Column) — خانه بازیکن (Strictly Thin View)
 */
export function PlayerHomeView() {
  const {
    isLoading,
    user,
    avatarUrl,
    handleAvatarError,
    passport,
    wallet,
    activeHold,
    holdSecondsLeft,
    todayQuest,
    quickTiles,
    nearbyVenues,
    recommendedSlots,
    tournaments,
    stores,
    products,
    heroBanner,
    activeRoleLabel,
    availableRoles,
    activeCityName,
  } = usePlayerHomePage();

  const rightSidebar = (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center gap-3 border-b border-hh-border pb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={user?.displayName || 'بازیکن'}
          onError={handleAvatarError}
          className="h-16 w-16 shrink-0 rounded-full border-2 border-hh-purple object-cover shadow-[0_0_20px_rgba(163,106,255,0.4)]"
        />
        <div className="min-w-0 flex-1 text-start">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-base font-extrabold text-hh-text">
              {user?.displayName || 'بازیکن هم‌حریف'}
            </h2>
            {user?.influencerVerified ? (
              <ShieldCheck className="h-4 w-4 shrink-0 text-hh-cyan" />
            ) : null}
          </div>
          <p className="hh-tabular mt-1 text-xs font-semibold text-hh-cyan">
            ELO {toPersianDigits(passport?.officialRankScore ?? 1200)} •{' '}
            {toPersianDigits(passport?.totalWins ?? 0)} برد
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {[
          { href: ROUTES.PROFILE, label: 'پاسپورت گیمر' },
          { href: ROUTES.BOOKINGS, label: 'رزروهای من' },
          { href: ROUTES.TEAMS, label: 'تیم‌ها و کلن‌ها' },
          { href: ROUTES.MISSIONS, label: 'مأموریت‌ها' },
          { href: ROUTES.SHOP, label: 'خریدهای من' },
          { href: ROUTES.GUARDIAN_HOME, label: 'هاب خانواده' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/40 px-4 py-2.5 text-center text-sm font-medium text-hh-text transition hover:border-hh-purple"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </Card>
  );

  const leftSidebar = (
    <>
      {activeHold ? (
        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-hh-text">رزرو فعال</span>
            <span className="hh-tabular text-lg font-extrabold text-hh-gold">
              {formatCountdownSeconds(holdSecondsLeft)}
            </span>
          </div>
          <p className="text-xs text-hh-muted">
            {activeHold.venueName} • {formatJalaliDateTime(activeHold.slotStart)}
          </p>
          <Link href={ROUTES.CHECKOUT_DETAIL(activeHold.id)}>
            <Button fullWidth>تکمیل پرداخت</Button>
          </Link>
        </Card>
      ) : null}

      <Card className="flex flex-col gap-3 p-5">
        <span className="text-sm font-bold text-hh-text">کیف پول</span>
        <p className="hh-tabular text-xl font-extrabold text-hh-cyan">
          {formatCurrencyIrr(wallet?.balanceIrr ?? 0, { unit: 'IRR' })}
        </p>
        <p className="hh-tabular text-xs text-hh-muted">
          معادل {formatCurrencyIrr(wallet?.balanceIrr ?? 0, { unit: 'TOMAN' })}
        </p>
        <Link href={ROUTES.WALLET}>
          <Button fullWidth variant="primary">
            شارژ کیف پول
          </Button>
        </Link>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <span className="text-sm font-bold text-hh-text">مأموریت امروز</span>
        <p className="text-xs leading-6 text-hh-muted">
          {todayQuest?.questTitle || 'یک بازی دوستانه یا رزرو سانس انجام بده'}
        </p>
        <p className="hh-tabular text-xs font-semibold text-hh-gold">
          پاداش {toPersianDigits(todayQuest?.rewardXp ?? 100)} XP
        </p>
        <Link href={ROUTES.MISSIONS}>
          <Button fullWidth variant="secondary">
            مأموریت‌ها
          </Button>
        </Link>
      </Card>
    </>
  );

  return (
    <PlayerShell rightSidebar={rightSidebar} leftSidebar={leftSidebar}>
      {isLoading ? (
        <HomeSkeleton />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Greeting & Mobile Role/City Pills */}
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">
                سلام {user?.displayName?.split(' ')[0] || 'قهرمان'}، آمادهٔ رقابتی؟
              </h1>
              <p className="text-sm text-hh-muted">
                امروز برای بردن آماده‌ای؟ مسیر بازی‌ات را انتخاب کن.
              </p>
            </div>

            {availableRoles.length > 1 ? (
              <div className="grid grid-cols-2 gap-2.5 lg:hidden">
                <Link
                  href={ROUTES.NOTIFICATIONS}
                  className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-2 text-center text-xs font-semibold text-hh-purple"
                >
                  {activeRoleLabel} ⌄
                </Link>
                <Link
                  href={ROUTES.NOTIFICATIONS}
                  className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-2 text-center text-xs font-medium text-hh-text"
                >
                  {activeCityName} ⌄
                </Link>
              </div>
            ) : (
              <div className="flex lg:hidden">
                <Link
                  href={ROUTES.NOTIFICATIONS}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-2 text-center text-xs font-medium text-hh-text"
                >
                  {activeCityName} ⌄
                </Link>
              </div>
            )}
          </section>

          {/* Hero Banner */}
          <Link
            href={heroBanner?.targetUrl || ROUTES.COMPETE}
            className="relative block overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroBanner?.imageUrl || '/images/hero-arena.png'}
              alt={heroBanner?.title || 'بازی کن. رقابت کن. بدرخش.'}
              className="h-48 w-full object-cover opacity-75 sm:h-56"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-start">
              <h2 className="text-xl font-extrabold text-hh-text sm:text-2xl">
                {heroBanner?.title || 'بازی کن. رقابت کن. بدرخش.'}
              </h2>
              <p className="mt-1 text-xs text-hh-muted sm:text-sm">
                {heroBanner?.subtitle || 'از صفحه بازی تا زمین واقعی؛ اینجا همه‌چیز به هم وصل است.'}
              </p>
            </div>
          </Link>

          {/* Mobile Active Hold Banner */}
          {activeHold ? (
            <Card className="flex flex-col gap-3 border-hh-gold/40 p-4 lg:hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-hh-muted">رزرو در انتظار پرداخت</span>
                <span className="hh-tabular text-base font-extrabold text-hh-gold">
                  {formatCountdownSeconds(holdSecondsLeft)}
                </span>
              </div>
              <p className="text-sm font-bold text-hh-text">
                {activeHold.venueName} • {activeHold.resourceName}
              </p>
              <Link href={ROUTES.CHECKOUT_DETAIL(activeHold.id)}>
                <Button fullWidth>تکمیل رزرو</Button>
              </Link>
            </Card>
          ) : null}

          {/* Quick Action Tiles (2x3 Mobile, 3-col Desktop) */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-extrabold text-hh-text">امروز چه بازی‌ای؟</h2>
            <div className="grid grid-cols-3 gap-3">
              {quickTiles.map((tile) => (
                <Link
                  key={tile.title}
                  href={tile.href}
                  className="group overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface transition hover:border-hh-purple/60"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-hh-raised">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tile.imageUrl}
                      alt={tile.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5 text-center text-xs font-bold text-hh-text sm:text-sm">
                    {tile.title}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Nearby Venues */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-hh-text">مجموعه‌های نزدیک تو</h2>
              <Link href={ROUTES.VENUES} className="text-xs font-semibold text-hh-purple hover:underline">
                همه مجموعه‌ها
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {nearbyVenues.map((venue, index) => (
                <Link key={venue.id} href={ROUTES.VENUE_DETAIL(venue.id)} className="block">
                  <ImageCard
                    title={venue.name}
                    subtitle={[venue.metroStationName, venue.districtName].filter(Boolean).join(' • ') || venue.address}
                    imageUrl={
                      venue.primaryAttachmentUrl ||
                      (index % 2 === 0 ? '/images/venue-gaming.png' : '/images/venue-futsal.png')
                    }
                    badge={
                      venue.isFamilyApproved ? (
                        <Badge variant="green">خانواده ✓</Badge>
                      ) : null
                    }
                    footer={
                      <div className="flex items-center justify-between text-xs">
                        <span className="hh-tabular font-bold text-hh-text">
                          {venue.minHourlyRateIrr
                            ? `هر ساعت از ${formatCurrencyIrr(venue.minHourlyRateIrr, { unit: 'IRR' })}`
                            : 'مشاهده تعرفه'}
                        </span>
                        <span className="hh-tabular inline-flex items-center gap-1 text-hh-gold">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          {toPersianDigits((venue.ratingAverage ?? 4.8).toFixed(1))}
                        </span>
                      </div>
                    }
                  />
                </Link>
              ))}
            </div>
          </section>

          {/* Recommended / Boosted Empty Slots */}
          {recommendedSlots.length > 0 ? (
            <HorizontalRail
              title="سانس‌های پیشنهادی و لحظه‌آخری"
              action={
                <Link href={ROUTES.VENUES} className="text-xs font-semibold text-hh-purple hover:underline">
                  همه سانس‌ها
                </Link>
              }
            >
              {recommendedSlots.map((slot) => (
                <Link
                  key={`${slot.venueId}-${slot.resourceId}-${slot.slotStart}`}
                  href={`${ROUTES.VENUE_BOOK(slot.venueId)}?resourceId=${slot.resourceId}`}
                  className="flex w-64 shrink-0 snap-start flex-col gap-2 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-3.5 transition hover:border-hh-purple/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-hh-text">{slot.venueName}</span>
                    {slot.boosted ? (
                      <Badge variant="purple">پیشنهاد ویژه</Badge>
                    ) : slot.discountBadge ? (
                      <Badge variant="gold">لحظه‌آخری</Badge>
                    ) : null}
                  </div>
                  <p className="truncate text-xs text-hh-muted">
                    {slot.resourceName} • {formatJalaliDateTime(slot.slotStart)}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="hh-tabular font-bold text-hh-cyan">
                      {formatCurrencyIrr(slot.hourlyRateIrr, { unit: 'IRR' })}
                    </span>
                    <span className="hh-tabular text-hh-muted">
                      {toPersianDigits(slot.remainingUnits)} از {toPersianDigits(slot.totalUnits)} آزاد
                    </span>
                  </div>
                </Link>
              ))}
            </HorizontalRail>
          ) : null}

          {/* Today's Quest Mobile Card */}
          <Card className="flex flex-col gap-3 p-4 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-hh-text">مأموریت امروز</span>
              <span className="hh-tabular text-xs font-bold text-hh-cyan">
                {toPersianDigits(todayQuest?.currentCount ?? 0)} از{' '}
                {toPersianDigits(todayQuest?.targetCount ?? 2)}
              </span>
            </div>
            <p className="text-sm font-semibold text-hh-text">
              {todayQuest?.questTitle || 'با یک دوست بازی کن'}
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-hh-bg">
              <div
                className="h-full rounded-full bg-hh-purple"
                style={{
                  width: `${
                    todayQuest && todayQuest.targetCount > 0
                      ? Math.min(100, Math.round((todayQuest.currentCount / todayQuest.targetCount) * 100))
                      : 50
                  }%`,
                }}
              />
            </div>
            <p className="hh-tabular text-xs text-hh-gold">
              پاداش: {toPersianDigits(todayQuest?.rewardXp ?? 100)} XP
            </p>
          </Card>

          {/* Compact Store & Shops Horizontal Rail */}
          <HorizontalRail
            title="فروشگاه"
            action={
              <Link href={ROUTES.SHOP} className="text-xs font-semibold text-hh-purple hover:underline">
                همه فروشگاه‌ها و کالاها
              </Link>
            }
          >
            {products.length > 0
              ? products.map((product, index) => (
                  <Link
                    key={product.id}
                    href={ROUTES.PRODUCT_DETAIL(product.slug)}
                    className="flex w-28 shrink-0 snap-start flex-col items-center justify-between gap-2 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-2.5 text-center transition hover:border-hh-purple sm:w-32"
                  >
                    <span className="line-clamp-1 w-full text-[11px] font-bold text-hh-text">
                      {product.title}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        product.coverImageUrl ||
                        (index % 2 === 0 ? '/images/shop-gear.png' : '/images/trophy-compete.png')
                      }
                      alt={product.title}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                    <span className="hh-tabular inline-flex items-center gap-1 text-[11px] font-bold text-hh-gold">
                      <Coins className="h-3 w-3 shrink-0 text-hh-gold" />
                      {formatCurrencyIrr(product.effectivePriceIrr)}
                    </span>
                  </Link>
                ))
              : stores.length > 0
                ? stores.map((store) => (
                    <Link
                      key={store.id}
                      href={ROUTES.SHOP}
                      className="flex w-32 shrink-0 snap-start flex-col items-center justify-between gap-2 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-3 text-center transition hover:border-hh-purple"
                    >
                      <span className="line-clamp-1 w-full text-[11px] font-bold text-hh-text">
                        {store.name}
                      </span>
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-hh-border bg-hh-raised">
                        {store.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={store.logoUrl}
                            alt={store.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Store className="h-5 w-5 text-hh-cyan" />
                        )}
                      </div>
                      <span className="hh-tabular text-[11px] font-semibold text-hh-cyan">
                        ★ {toPersianDigits(store.rating.toFixed(1))} •{' '}
                        {toPersianDigits(store.totalOrdersCount)} سفارش
                      </span>
                    </Link>
                  ))
                : [
                    { title: 'تجهیزات گیمینگ', img: '/images/shop-gear.png', tag: 'سپر امانت' },
                    { title: 'آیتم و بتل‌پس', img: '/images/trophy-compete.png', tag: 'تحویل آنی' },
                    { title: 'لوازم ورزشی', img: '/images/venue-futsal.png', tag: 'تضمین اصالت' },
                    { title: 'فروشگاه‌های برتر', img: '/images/venue-gaming.png', tag: 'مشاهده همه' },
                  ].map((item) => (
                    <Link
                      key={item.title}
                      href={ROUTES.SHOP}
                      className="flex w-28 shrink-0 snap-start flex-col items-center justify-between gap-2 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-2.5 text-center transition hover:border-hh-purple sm:w-32"
                    >
                      <span className="line-clamp-1 w-full text-[11px] font-bold text-hh-text">
                        {item.title}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.img}
                        alt={item.title}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <span className="text-[11px] font-semibold text-hh-gold">{item.tag}</span>
                    </Link>
                  ))}
          </HorizontalRail>

          {/* Verified Stores Strip when both stores and products exist */}
          {products.length > 0 && stores.length > 0 ? (
            <HorizontalRail
              title="فروشگاه‌های تاییدشده"
              action={
                <Link href={ROUTES.SHOP} className="text-xs font-semibold text-hh-purple hover:underline">
                  مشاهده همه
                </Link>
              }
            >
              {stores.map((store) => (
                <Link
                  key={store.id}
                  href={ROUTES.SHOP}
                  className="flex w-36 shrink-0 snap-start items-center gap-2.5 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-3 transition hover:border-hh-purple"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-hh-border bg-hh-raised">
                    {store.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={store.logoUrl}
                        alt={store.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Store className="h-4 w-4 text-hh-cyan" />
                    )}
                  </div>
                  <div className="min-w-0 text-start">
                    <p className="truncate text-xs font-bold text-hh-text">{store.name}</p>
                    <p className="hh-tabular text-[11px] text-hh-muted">
                      ★ {toPersianDigits(store.rating.toFixed(1))} •{' '}
                      {toPersianDigits(store.totalOrdersCount)} سفارش
                    </p>
                  </div>
                </Link>
              ))}
            </HorizontalRail>
          ) : null}

          {/* Tournaments Rail */}
          {tournaments.length > 0 ? (
            <HorizontalRail
              title="تورنمنت‌ها، پیش‌بینی و رویدادها"
              action={
                <Link href={ROUTES.COMPETE} className="text-xs font-semibold text-hh-purple hover:underline">
                  همه رقابت‌ها
                </Link>
              }
            >
              {tournaments.map((t) => (
                <Link
                  key={t.id}
                  href={ROUTES.TOURNAMENT_DETAIL(t.id)}
                  className="w-72 shrink-0 snap-start"
                >
                  <ImageCard
                    title={t.title}
                    subtitle={`${t.gameTitle} • جایزه ${formatCurrencyIrr(t.prizePoolIrr, { unit: 'IRR' })}`}
                    imageUrl="/images/trophy-compete.png"
                  />
                </Link>
              ))}
            </HorizontalRail>
          ) : null}
        </div>
      )}
    </PlayerShell>
  );
}

