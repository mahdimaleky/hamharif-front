'use client';

import { Bell, ChevronDown, LogOut, MessageCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandLogo } from '@/components/shared/BrandLogo';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import {
  useConsoleAccessGuard,
  useShellNavigation,
  useTopBarState,
} from '@/hooks/shared/useShellNavigation';
import { cn, toPersianDigits } from '@/lib/utils';

export interface OperatorNavItem {
  href: string;
  label: string;
}

const DEFAULT_OPERATOR_NAV: OperatorNavItem[] = [
  { href: ROUTES.OPERATOR_HOME, label: 'سالن زنده' },
  { href: `${ROUTES.OPERATOR_HOME}/check-in`, label: 'پذیرش سریع' },
  { href: `${ROUTES.OPERATOR_HOME}/scan`, label: 'اسکن ورود' },
  { href: `${ROUTES.OPERATOR_HOME}/referee`, label: 'داوری مسابقه' },
  { href: `${ROUTES.OPERATOR_HOME}/chat`, label: 'پیام مشتریان' },
];

export interface OperatorShellProps {
  title?: string;
  subtitle?: string;
  navItems?: OperatorNavItem[];
  children: ReactNode;
}

/**
 * Operator Shell matching `R03 • پذیرش تبلت.png` (top horizontal tabs on tablet)
 * and `O01 • سالن زنده و برنامه روز.png` (desktop right sidebar). Strictly Thin View.
 */
export function OperatorShell({
  title,
  subtitle,
  navItems = DEFAULT_OPERATOR_NAV,
  children,
}: OperatorShellProps) {
  const { isRouteActive } = useShellNavigation();
  const guard = useConsoleAccessGuard('OPERATOR');
  const {
    activeVenue,
    managedVenues,
    availableRoles,
    switchVenue,
    unreadChatCount,
    unreadNotificationsCount,
    handleLogout,
    isLoggingOut,
  } = useTopBarState();

  return (
    <div className="flex min-h-dvh flex-col bg-hh-bg text-hh-text">
      {/* Top Operational Header */}
      <header className="sticky top-0 z-30 border-b border-hh-border/70 bg-hh-bg/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-hh-text sm:text-base">
              اپراتور / {activeVenue?.venueName ?? 'شعبه فعال'}
            </span>
            {managedVenues.length > 1 ? (
              <div className="relative">
                <select
                  aria-label="انتخاب شعبه فعال"
                  value={activeVenue?.venueId ?? ''}
                  onChange={(e) => switchVenue(e.target.value)}
                  className="appearance-none rounded-full border border-hh-border bg-hh-surface py-1 pe-7 ps-3 text-xs text-hh-text focus:border-hh-purple focus:outline-none"
                >
                  {managedVenues.map((venue) => (
                    <option key={venue.venueId} value={venue.venueId}>
                      {venue.venueName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-hh-muted" />
              </div>
            ) : null}
          </div>

          <BrandLogo href={ROUTES.OPERATOR_HOME} compact />

          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.NOTIFICATIONS}
              className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-1.5 text-xs text-hh-muted hover:text-hh-text"
            >
              اعلان‌ها {unreadNotificationsCount > 0 ? toPersianDigits(unreadNotificationsCount) : ''}
              <Bell className="ms-1 inline h-3.5 w-3.5" />
            </Link>
            <Link
              href={ROUTES.CHAT}
              className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-1.5 text-xs text-hh-muted hover:text-hh-text"
            >
              چت {unreadChatCount > 0 ? toPersianDigits(unreadChatCount) : ''}
              <MessageCircle className="ms-1 inline h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Tablet/Mobile Horizontal Tab Bar matching R03 */}
        <nav
          aria-label="تب‌های پنل اپراتور"
          className="mx-auto flex w-full max-w-[1440px] items-center gap-2 overflow-x-auto border-t border-hh-border/50 px-4 py-2 lg:hidden"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'whitespace-nowrap rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-semibold transition',
                isRouteActive(item.href)
                  ? 'bg-hh-raised text-hh-purple'
                  : 'text-hh-muted hover:text-hh-text',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Right Sidebar matching O01 */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-5 lg:flex">
          <div className="flex flex-col gap-4">
            <div className="border-b border-hh-border pb-3">
              <h2 className="text-base font-bold text-hh-text">پنل اپراتور</h2>
              <p className="mt-1 text-xs text-hh-muted">
                {activeVenue?.venueName ?? 'مدیریت سالن زنده'}
              </p>
            </div>
            <nav aria-label="منوی اپراتور" className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-sm font-medium transition',
                    isRouteActive(item.href)
                      ? 'border-hh-purple/60 bg-hh-raised text-hh-purple'
                      : 'border-hh-border bg-hh-bg/40 text-hh-text hover:border-hh-purple/50',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hh-border pt-3 text-xs text-hh-muted">
            <Link href={ROUTES.SUPPORT} className="hover:text-hh-text">
              پشتیبانی
            </Link>
            {availableRoles.length > 1 ? (
              <Link href={ROUTES.NOTIFICATIONS} className="hover:text-hh-text">
                تغییر نقش
              </Link>
            ) : null}
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 text-hh-red hover:underline disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {guard.isChecking ? (
            <CardListSkeleton count={3} />
          ) : !guard.isAuthorized ? (
            <Card className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
              <ShieldAlert className="h-10 w-10 text-hh-red" />
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-hh-text">عدم دسترسی به پنل اپراتور</h2>
                <p className="text-xs leading-6 text-hh-muted">
                  این بخش مخصوص اپراتور و مدیران سالن است.
                </p>
              </div>
              <div className="flex w-full gap-2">
                <Link href={guard.fallbackRoute} className="flex-1">
                  <Button fullWidth variant="secondary" size="sm">
                    بازگشت به پنل من
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  className="flex-1"
                  onClick={() => void handleLogout()}
                >
                  تغییر حساب
                </Button>
              </div>
            </Card>
          ) : (
            <>
              {title ? (
                <div className="mb-5 flex flex-col gap-1">
                  <h1 className="text-2xl font-extrabold text-hh-text">{title}</h1>
                  {subtitle ? <p className="text-xs text-hh-muted">{subtitle}</p> : null}
                </div>
              ) : null}
              {children}
            </>
          )}
        </main>
      </div>

      <footer className="border-t border-hh-border bg-hh-surface/30 px-4 py-3 text-center text-xs text-hh-muted">
        هم‌حریف • پنل امن مدیریت و عملیات • مبالغ به ریال ثبت و معادل تومان نمایش داده می‌شوند
      </footer>
    </div>
  );
}

