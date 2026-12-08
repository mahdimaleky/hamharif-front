'use client';

import { Bell, LogOut, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { BottomNav } from '@/components/shared/BottomNav';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { TopBar } from '@/components/shared/TopBar';
import { ROUTES } from '@/constants';
import {
  usePlayerAccessGuard,
  useShellNavigation,
  useTopBarState,
} from '@/hooks/shared/useShellNavigation';
import { cn, toPersianDigits } from '@/lib/utils';

const DESKTOP_PLAYER_NAV = [
  { href: ROUTES.PLAYER_HOME, label: 'خانه' },
  { href: ROUTES.VENUES, label: 'کشف مجموعه' },
  { href: ROUTES.COMPETE, label: 'رقابت' },
  { href: ROUTES.FEED, label: 'فید' },
  { href: ROUTES.SHOP, label: 'فروشگاه' },
] as const;

const SIDEBAR_QUICK_LINKS = [
  { href: ROUTES.PROFILE, label: 'پاسپورت گیمر' },
  { href: ROUTES.BOOKINGS, label: 'رزروهای من' },
  { href: ROUTES.TEAMS, label: 'تیم‌ها و کلن‌ها' },
  { href: ROUTES.MISSIONS, label: 'مأموریت‌ها' },
  { href: ROUTES.SHOP, label: 'خریدهای من' },
  { href: ROUTES.GUARDIAN_HOME, label: 'هاب خانواده' },
] as const;

export interface PlayerShellProps {
  children: ReactNode;
  rightSidebar?: ReactNode;
  leftSidebar?: ReactNode;
}

/**
 * Player & Guardian App Shell matching `M04` (mobile) and `R02 • خانه دسکتاپ.png` (3-column desktop).
 * Strictly Thin View — navigation & counters delegated to hooks.
 */
export function PlayerShell({ children, rightSidebar, leftSidebar }: PlayerShellProps) {
  const { isRouteActive } = useShellNavigation();
  const guard = usePlayerAccessGuard();
  const {
    user,
    avatarUrl,
    handleAvatarError,
    activeRoleLabel,
    availableRoles,
    unreadChatCount,
    unreadNotificationsCount,
    handleLogout,
    isLoggingOut,
  } = useTopBarState();

  if (guard.isChecking || guard.isBlocked) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-4xl bg-hh-bg px-4 py-10 text-hh-text">
        <CardListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-hh-bg text-hh-text">
      {/* Mobile / Tablet TopBar */}
      <div className="lg:hidden">
        <TopBar />
      </div>

      {/* Desktop Top Navigation matching R02 */}
      <header className="sticky top-0 z-30 hidden border-b border-hh-border/70 bg-hh-bg/90 backdrop-blur-md lg:block">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-8">
            <BrandLogo href={ROUTES.PLAYER_HOME} />
            <nav aria-label="ناوبری بازیکن" className="flex items-center gap-6">
              {DESKTOP_PLAYER_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'text-sm font-semibold transition hover:text-hh-text',
                    isRouteActive(item.href) ? 'text-hh-purple' : 'text-hh-muted',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {availableRoles.length > 1 ? (
              <Link
                href={ROUTES.NOTIFICATIONS}
                className="rounded-full border border-hh-border bg-hh-surface px-3.5 py-1.5 text-xs font-medium text-hh-text hover:border-hh-purple"
              >
                {activeRoleLabel}
              </Link>
            ) : null}
            <Link
              href={ROUTES.CHAT}
              aria-label="گفت‌وگوها"
              className="relative flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text hover:border-hh-purple"
            >
              <MessageCircle className="h-4 w-4" />
              {unreadChatCount > 0 ? (
                <span className="hh-tabular absolute -top-1.5 -start-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-hh-pink px-1 text-[10px] font-bold">
                  {toPersianDigits(unreadChatCount)}
                </span>
              ) : null}
            </Link>
            <Link
              href={ROUTES.NOTIFICATIONS}
              aria-label="اعلان‌ها"
              className="relative flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text hover:border-hh-purple"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 ? (
                <span className="hh-tabular absolute -top-1.5 -start-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-hh-pink px-1 text-[10px] font-bold">
                  {toPersianDigits(unreadNotificationsCount)}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content: 1-col mobile, 3-col desktop (R02) */}
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-5 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:pb-10">
        {/* Right Column (Profile & Quick Links in RTL) */}
        <aside className="hidden lg:col-span-3 lg:flex lg:flex-col lg:gap-4">
          {rightSidebar ?? (
            <div className="rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-5">
              <div className="flex items-center gap-3 border-b border-hh-border pb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl}
                  alt={user?.displayName || 'آواتار بازیکن'}
                  onError={handleAvatarError}
                  className="h-11 w-11 shrink-0 rounded-full border border-hh-border object-cover"
                />
                <div className="flex min-w-0 flex-col gap-0.5 text-start">
                  <span className="truncate text-base font-bold text-hh-text">
                    {user?.displayName || 'بازیکن هم‌حریف'}
                  </span>
                  <span className="truncate text-xs text-hh-cyan">
                    {user?.username ? `@${user.username}` : 'پاسپورت گیمینگ'}
                  </span>
                </div>
              </div>
              <nav className="mt-4 flex flex-col gap-2">
                {SIDEBAR_QUICK_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-center text-sm font-medium transition',
                      isRouteActive(link.href)
                        ? 'border-hh-purple/60 bg-hh-raised text-hh-purple'
                        : 'border-hh-border bg-hh-bg/40 text-hh-text hover:border-hh-purple/50',
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {user ? (
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="mt-2 flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-hh-red/30 bg-hh-red/10 px-3.5 py-2 text-xs font-semibold text-hh-red transition hover:bg-hh-red/20 disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{isLoggingOut ? 'در حال خروج...' : 'خروج از حساب'}</span>
                  </button>
                ) : null}
              </nav>
            </div>
          )}
        </aside>

        {/* Center Main Column */}
        <main className={cn('min-w-0', leftSidebar ? 'lg:col-span-6' : 'lg:col-span-9')}>
          {children}
        </main>

        {/* Left Column (Active Hold / Wallet / Mission Widgets) */}
        {leftSidebar ? (
          <aside className="hidden lg:col-span-3 lg:flex lg:flex-col lg:gap-4">
            {leftSidebar}
          </aside>
        ) : null}
      </div>

      {/* Mobile Floating BottomNav */}
      <BottomNav />
    </div>
  );
}

