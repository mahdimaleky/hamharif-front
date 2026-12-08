'use client';

import Link from 'next/link';

import { ROUTES } from '@/constants';
import { useOfflinePage } from '@/hooks';

/**
 * X04 — اتصال و نصب PWA (Thin View)
 * All logic resides in `useOfflinePage`.
 */
export default function OfflinePage() {
  const { isOnline, canInstallPrompt, isInstalled, promptInstall, handleRetry } =
    useOfflinePage();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 py-8">
      <header className="flex items-center justify-between">
        <Link href={ROUTES.LANDING} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-hh-purple/20 text-lg font-extrabold text-hh-purple">
            H
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold text-hh-text">هم‌حریف</span>
            <span className="text-[11px] font-medium tracking-wider text-hh-purple">
              HAMHARIF
            </span>
          </div>
        </Link>
        <span className="rounded-full border border-hh-border bg-hh-surface px-3 py-1 text-xs text-hh-muted">
          {isOnline ? 'آنلاین' : 'آفلاین'}
        </span>
      </header>

      <h1 className="text-2xl font-bold text-hh-text">اتصال و نصب PWA</h1>

      <section className="rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-5 text-center">
        <h2 className="text-xl font-bold text-hh-cyan">
          {isOnline ? 'اتصال اینترنت برقرار است' : 'اتصال اینترنت قطع است'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-hh-muted">
          صفحهٔ فعلی قابل مشاهده است؛ رزرو، پرداخت و ارسال پیام تا اتصال دوباره در دسترس
          نیست.
        </p>
      </section>

      <button
        type="button"
        onClick={handleRetry}
        className="hh-cta-gradient w-full rounded-[var(--radius-sm)] px-5 py-3.5 text-base font-semibold text-hh-text transition"
      >
        تلاش دوباره
      </button>

      <section className="rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-5">
        <h2 className="text-lg font-bold text-hh-text">هم‌حریف روی صفحهٔ اصلی</h2>
        <ul className="mt-3 space-y-2 text-sm text-hh-muted">
          <li>در iPhone: اشتراک‌گذاری ← افزودن به صفحه اصلی</li>
          <li>در Android: منوی مرورگر ← نصب برنامه</li>
        </ul>
        <div className="mt-4 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3.5 text-sm text-hh-cyan">
          نصب اختیاری است؛ تجربه مرورگر همچنان در دسترس می‌ماند.
        </div>
        {canInstallPrompt && !isInstalled ? (
          <button
            type="button"
            onClick={promptInstall}
            className="mt-4 w-full rounded-[var(--radius-sm)] border border-hh-purple/50 bg-hh-raised px-4 py-3 text-sm font-semibold text-hh-text transition hover:border-hh-purple"
          >
            نصب سریع هم‌حریف
          </button>
        ) : null}
      </section>
    </main>
  );
}

