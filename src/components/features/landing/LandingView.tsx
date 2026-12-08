'use client';

import { ChevronDown, Plus, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

import { LandingShell } from '@/components/shells/LandingShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { ROUTES } from '@/constants';
import { useLandingPage } from '@/hooks/pages/landing/useLandingPage';
import { cn, toPersianDigits } from '@/lib/utils';
import type { LandingPageResponse, PagedResponse, VenueSummaryResponse } from '@/types';

export interface LandingViewProps {
  initialLanding: LandingPageResponse | null;
  initialVenues: PagedResponse<VenueSummaryResponse>;
}

/**
 * Comprehensive SEO-First Landing View (`M05` / `R01`) — Strictly Thin View.
 */
export function LandingView({ initialLanding, initialVenues }: LandingViewProps) {
  const {
    primaryCtaHref,
    activeHeroBanner,
    featureCards,
    statsItems,
    featuredVenues,
    steps,
    faqs,
    openFaqIndex,
    toggleFaq,
    handleHeroBannerClick,
  } = useLandingPage({ initialLanding, initialVenues });

  return (
    <LandingShell>
      <div className="flex flex-col gap-10 pb-8 sm:gap-14">
        {/* 1. Hero Section (M05 / R01) */}
        <section className="relative overflow-hidden rounded-[var(--radius-lg)] border border-hh-border bg-hh-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeHeroBanner?.imageUrl || '/images/hero-arena.png'}
            alt={activeHeroBanner?.title || 'رقابت از اینجا شروع می‌شود'}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/75 to-hh-bg/35 sm:bg-gradient-to-l sm:from-hh-bg/95 sm:via-hh-bg/75 sm:to-transparent" />

          <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:min-h-[440px] sm:max-w-2xl sm:justify-center sm:p-12">
            <span className="text-xs font-semibold text-hh-cyan sm:text-sm">
              {activeHeroBanner?.sponsorName
                ? `پیشنهاد ویژه • ${activeHeroBanner.sponsorName}`
                : 'از صفحه بازی تا زمین واقعی'}
            </span>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-hh-text sm:text-5xl">
              {activeHeroBanner?.title || 'رقابت از اینجا شروع می‌شود.'}
            </h1>
            <p className="mt-3 text-sm leading-7 text-hh-muted sm:text-base">
              {activeHeroBanner?.subtitle ||
                'هم‌بازی پیدا کن، سانس بگیر و برای قهرمانی رقابت کن؛ دنیای بازی و ورزش تو، یک‌جا.'}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href={activeHeroBanner?.targetUrl || primaryCtaHref}
                onClick={handleHeroBannerClick}
                className="hh-cta-gradient inline-flex h-12 items-center justify-center rounded-[var(--radius-sm)] px-8 text-sm font-bold text-hh-text shadow-lg transition sm:min-w-64"
              >
                {activeHeroBanner?.ctaText || 'ورود به دنیای هم‌حریف'}
              </Link>
              <Link
                href={ROUTES.OFFLINE}
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/70 px-4 text-xs text-hh-muted transition hover:border-hh-purple hover:text-hh-text"
              >
                موبایل‌فرست / قابل نصب روی گوشی
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Trust Strip */}
        <Card className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 py-3.5 text-center text-xs font-semibold text-hh-cyan sm:text-sm">
          <span>رزرو مطمئن</span>
          <span className="text-hh-border">•</span>
          <span>رقابت منصفانه</span>
          <span className="text-hh-border">•</span>
          <span>خرید امن</span>
          <span className="text-hh-border">•</span>
          <span>همراه خانواده</span>
        </Card>

        {/* Optional CMS Stats Counter */}
        {statsItems.length > 0 ? (
          <section className="grid gap-3 sm:grid-cols-3">
            {statsItems.map((stat) => (
              <Card key={stat.label} className="p-5 text-center">
                <p className="hh-tabular text-2xl font-extrabold text-hh-purple sm:text-3xl">
                  {stat.prefix ?? ''}
                  {toPersianDigits(stat.value)}
                  {stat.suffix ?? ''}
                </p>
                <p className="mt-1 text-xs text-hh-muted">{stat.label}</p>
              </Card>
            ))}
          </section>
        ) : null}

        {/* 3. Feature Cards */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-extrabold text-hh-text">دنیای تو، فراتر از یک بازی</h2>
            <p className="text-sm text-hh-muted">
              هر بار یک مسیر؛ از پیدا کردن حریف تا ساختن تیم رؤیایی.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featureCards.map((card) => (
              <Link key={card.title} href={card.href} className="block">
                <ImageCard
                  title={card.title}
                  subtitle={card.description}
                  imageUrl={card.imageUrl}
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Featured Venues */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-hh-text">یک جای خوب برای بازی پیدا کن</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {featuredVenues.map((venue) => (
              <Link key={venue.id} href={venue.href} className="block">
                <ImageCard
                  title={venue.name}
                  subtitle={venue.subtitle}
                  imageUrl={venue.imageUrl}
                  badge={
                    venue.isFamilyApproved ? (
                      <Badge variant="green">
                        <ShieldCheck className="h-3 w-3" />
                        خانواده
                      </Badge>
                    ) : null
                  }
                />
              </Link>
            ))}
          </div>
          <Link
            href={ROUTES.VENUES}
            className="hh-cta-gradient inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] text-sm font-bold text-hh-text transition"
          >
            کشف مجموعه‌های نزدیک
          </Link>
        </section>

        {/* 5. 3 Steps */}
        <Card className="p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-hh-text sm:text-2xl">سه قدم تا بازی بعدی</h2>
          <div className="mt-4 flex flex-col gap-3">
            {steps.map((step) => (
              <div
                key={step.num}
                className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/40 px-4 py-3 text-sm sm:text-base"
              >
                <span className="hh-tabular font-extrabold text-hh-cyan">{step.num} /</span>
                <span className="font-medium text-hh-text">{step.text}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* 6. Tournaments Showcase */}
        <Card className="grid items-center gap-6 p-6 sm:grid-cols-12 sm:p-8">
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-raised sm:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/trophy-compete.png"
              alt="تورنمنت‌های هم‌حریف"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-3 sm:col-span-7">
            <h2 className="text-2xl font-extrabold text-hh-text">برای یک برد بزرگ‌تر</h2>
            <p className="text-sm leading-7 text-hh-muted">
              براکت زنده، ثبت نتیجه و مسیر روشن تا قهرمانی. مسابقه‌های آنلاین و حضوری را دنبال کن.
            </p>
            <Link
              href={ROUTES.COMPETE}
              className="hh-cta-gradient mt-2 inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] px-6 text-sm font-bold text-hh-text sm:w-fit sm:min-w-52"
            >
              دیدن تورنمنت‌ها
            </Link>
          </div>
        </Card>

        {/* 7. Family Hub Banner */}
        <Card className="flex flex-col gap-3 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-hh-text sm:text-2xl">
            هیجان برای فرزند؛ آرامش برای خانواده
          </h2>
          <p className="text-sm leading-7 text-hh-muted">
            کنترل هزینه و زمان، تأیید رزرو و اعلان ورود به مجموعه؛ بدون از دست دادن لذت بازی.
          </p>
          <Link
            href={ROUTES.GUARDIAN_HOME}
            className="hh-cta-gradient mt-1 inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] text-sm font-bold text-hh-text"
          >
            آشنایی با هاب والدین
          </Link>
        </Card>

        {/* 8. B2B Venue / Store Partner Banner */}
        <Card className="flex flex-col gap-3 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-hh-text sm:text-2xl">
            مجموعه یا فروشگاه داری؟
          </h2>
          <p className="text-sm leading-7 text-hh-muted">
            پذیرش، منابع، رویدادها، سفارش و تسویه را از یک میز کار مدیریت کن.
          </p>
          <Link
            href={ROUTES.VENUE_REGISTER}
            className="hh-cta-gradient mt-1 inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] text-sm font-bold text-hh-text"
          >
            شروع همکاری
          </Link>
        </Card>

        {/* 9. PWA Prompt Banner */}
        <Card className="flex flex-col gap-3 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-hh-text sm:text-2xl">
            هم‌حریف، همیشه دم دست
          </h2>
          <p className="text-sm leading-7 text-hh-muted">
            از منوی مرورگر «افزودن به صفحه اصلی» را انتخاب کن؛ بدون نیاز به فروشگاه اپ.
          </p>
          <Link
            href={ROUTES.OFFLINE}
            className="hh-cta-gradient mt-1 inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] text-sm font-bold text-hh-text"
          >
            راهنمای نصب روی گوشی
          </Link>
        </Card>

        {/* 10. FAQ Progressive Disclosure */}
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-hh-text">قبل از شروع بپرس</h2>
          <div className="flex flex-col gap-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <Card key={faq.question} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start text-sm font-semibold text-hh-text transition hover:bg-hh-raised/40 sm:text-base"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-hh-purple" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-hh-muted" />
                    )}
                  </button>
                  <div
                    className={cn(
                      'grid transition-all duration-200',
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-hh-border/70 px-5 py-4 text-sm leading-7 text-hh-muted">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </LandingShell>
  );
}

