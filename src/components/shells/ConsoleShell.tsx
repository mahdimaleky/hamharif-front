'use client';

import { Bell, ChevronDown, LifeBuoy, LogOut, Menu, MessageCircle, ShieldAlert, X } from 'lucide-react';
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
import type { WorkspaceRole } from '@/types';

export interface ConsoleNavItem {
  href: string;
  label: string;
}

export interface ConsoleShellProps {
  consoleTitle: string;
  roleHeaderLabel: string;
  pageTitle?: string;
  pageSubtitle?: string;
  navItems: ConsoleNavItem[];
  activeNavHref?: string;
  requiredRole?: WorkspaceRole;
  kpiStrip?: ReactNode;
  children: ReactNode;
}

/**
 * Operational & Governance Console Shell for Venue Owner,
 * Store Merchant, and Platform Admin. Strictly Thin View.
 */
export function ConsoleShell({
  consoleTitle,
  roleHeaderLabel,
  pageTitle,
  pageSubtitle,
  navItems,
  activeNavHref,
  requiredRole,
  kpiStrip,
  children,
}: ConsoleShellProps) {
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, isRouteActive } =
    useShellNavigation();
  const guard = useConsoleAccessGuard(requiredRole);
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

  const isAdminConsole = requiredRole === 'ADMIN';
  const consoleRootHref = isAdminConsole
    ? ROUTES.ADMIN_HOME
    : requiredRole === 'VENUE_OWNER'
      ? ROUTES.VENUE_OWNER_HOME
      : requiredRole === 'SELLER'
        ? ROUTES.SELLER_HOME
        : ROUTES.LANDING;
  const supportHref = isAdminConsole
    ? `${ROUTES.ADMIN_HOME}/system?tab=support`
    : ROUTES.SUPPORT;

  return (
    <div className="flex min-h-dvh flex-col bg-hh-bg text-hh-text">
      <header className="sticky top-0 z-30 border-b border-hh-border/70 bg-hh-bg/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="منوی کنسول"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text lg:hidden"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="text-sm font-bold text-hh-text sm:text-base">
              {roleHeaderLabel}
              {!isAdminConsole && activeVenue ? ` / ${activeVenue.venueName}` : ''}
            </span>
            {!isAdminConsole && managedVenues.length > 1 ? (
              <div className="relative hidden sm:block">
                <select
                  aria-label="انتخاب شعبه"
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

          <BrandLogo href={consoleRootHref} compact />

          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.NOTIFICATIONS}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-1.5 text-xs text-hh-muted hover:text-hh-text"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>اعلان‌ها</span>
              {unreadNotificationsCount > 0 ? (
                <span className="hh-tabular text-hh-pink">
                  {toPersianDigits(unreadNotificationsCount)}
                </span>
              ) : null}
            </Link>
            {isAdminConsole ? (
              <Link
                href={supportHref}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-1.5 text-xs text-hh-muted hover:text-hh-text"
              >
                <LifeBuoy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">تیکت‌ها</span>
              </Link>
            ) : (
              <Link
                href={ROUTES.CHAT}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-1.5 text-xs text-hh-muted hover:text-hh-text"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">چت</span>
                {unreadChatCount > 0 ? (
                  <span className="hh-tabular text-hh-pink">
                    {toPersianDigits(unreadChatCount)}
                  </span>
                ) : null}
              </Link>
            )}
          </div>
        </div>

        {isMobileMenuOpen ? (
          <nav
            aria-label="منوی موبایل کنسول"
            className="flex flex-col gap-1.5 border-t border-hh-border bg-hh-surface px-4 py-3 lg:hidden"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className={cn(
                  'rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium',
                  isRouteActive(item.href, activeNavHref)
                    ? 'bg-hh-raised text-hh-purple'
                    : 'text-hh-text hover:bg-hh-raised/60',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-64 shrink-0 flex-col justify-between rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-5 lg:flex">
          <div className="flex flex-col gap-4">
            <div className="border-b border-hh-border pb-3">
              <h2 className="text-base font-bold text-hh-text">{consoleTitle}</h2>
              <p className="mt-1 text-xs text-hh-muted">
                {isAdminConsole ? 'محیط عملیاتی مدیریت کل' : activeVenue?.venueName ?? 'محیط عملیاتی'}
              </p>
            </div>
            <nav aria-label={consoleTitle} className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-[var(--radius-sm)] border px-3.5 py-2 text-xs font-semibold transition',
                    isRouteActive(item.href, activeNavHref)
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
            <Link href={supportHref} className="hover:text-hh-text">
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

        <main className="min-w-0 flex-1 space-y-6">
          {guard.isChecking ? (
            <CardListSkeleton count={3} />
          ) : !guard.isAuthorized ? (
            <Card className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
              <ShieldAlert className="h-10 w-10 text-hh-red" />
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-hh-text">عدم دسترسی به این پنل</h2>
                <p className="text-xs leading-6 text-hh-muted">
                  حساب کاربری فعلی شما مجوز ورود به {consoleTitle} را ندارد. می‌توانید به پنل اختصاصی خود بازگردید یا با حساب مدیریتی وارد شوید.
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
                  تغییر حساب کاربری
                </Button>
              </div>
            </Card>
          ) : (
            <>
              {pageTitle ? (
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">{pageTitle}</h1>
                  {pageSubtitle ? <p className="text-xs text-hh-muted">{pageSubtitle}</p> : null}
                </div>
              ) : null}

              {kpiStrip ? <section className="w-full">{kpiStrip}</section> : null}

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

