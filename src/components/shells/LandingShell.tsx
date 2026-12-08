'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandLogo } from '@/components/shared/BrandLogo';
import { ROUTES } from '@/constants';
import { useShellNavigation } from '@/hooks/shared/useShellNavigation';
import { cn } from '@/lib/utils';

const LANDING_NAV_ITEMS = [
  { href: ROUTES.VENUES, label: 'مجموعه‌ها' },
  { href: ROUTES.COMPETE, label: 'رقابت‌ها' },
  { href: ROUTES.SHOP, label: 'فروشگاه' },
  { href: ROUTES.GUARDIAN_HOME, label: 'خانواده' },
  { href: ROUTES.VENUE_REGISTER, label: 'برای کسب‌وکارها' },
] as const;

export interface LandingShellProps {
  children: ReactNode;
}

/**
 * Public SEO-First Landing Shell matching `M05 • لندینگ جامع.png` & `R01 • لندینگ موبایل.png` (Thin View).
 */
export function LandingShell({ children }: LandingShellProps) {
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, isRouteActive } =
    useShellNavigation();

  return (
    <div className="flex min-h-dvh flex-col bg-hh-bg text-hh-text">
      <header className="sticky top-0 z-30 border-b border-hh-border/70 bg-hh-bg/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <BrandLogo href={ROUTES.LANDING} />

          <nav aria-label="ناوبری عمومی" className="hidden items-center gap-6 md:flex">
            {LANDING_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-sm font-medium transition hover:text-hh-text',
                  isRouteActive(item.href) ? 'text-hh-purple' : 'text-hh-muted',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href={ROUTES.LOGIN}
              className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-raised px-4 py-2 text-sm font-semibold text-hh-text transition hover:border-hh-purple"
            >
              ورود / ثبت‌نام
            </Link>
          </div>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label="منوی ناوبری"
            className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text md:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isMobileMenuOpen ? (
          <div className="border-t border-hh-border bg-hh-surface px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2">
              {LANDING_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-hh-text hover:bg-hh-raised"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={ROUTES.LOGIN}
                onClick={closeMobileMenu}
                className="hh-cta-gradient mt-2 rounded-[var(--radius-sm)] px-4 py-2.5 text-center text-sm font-semibold text-hh-text"
              >
                ورود / ثبت‌نام
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>

      <footer className="border-t border-hh-border bg-hh-surface/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold text-hh-text">هم‌حریف / HAMHARIF</span>
            <span className="text-xs text-hh-purple">بازی، رقابت، رفاقت.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-hh-muted">
            <Link href={ROUTES.SUPPORT} className="hover:text-hh-text">
              پشتیبانی
            </Link>
            <Link href={ROUTES.VENUE_REGISTER} className="hover:text-hh-text">
              همکاری با ما (ثبت مجموعه / فروشگاه)
            </Link>
            <Link href={ROUTES.OFFLINE} className="hover:text-hh-text">
              راهنمای نصب PWA
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

