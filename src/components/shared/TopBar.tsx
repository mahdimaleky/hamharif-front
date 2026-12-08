'use client';

import { Bell, ChevronDown, MessageCircle } from 'lucide-react';
import Link from 'next/link';

import { ROUTES } from '@/constants';
import { useTopBarState } from '@/hooks/shared/useShellNavigation';
import { toPersianDigits } from '@/lib/utils';

import { BrandLogo } from './BrandLogo';

export interface TopBarProps {
  onOpenCityPicker?: () => void;
}

/**
 * Mobile & Tablet Player TopBar matching `00 • HAMHARIF.png` & `M04` (Thin View).
 */
export function TopBar({ onOpenCityPicker }: TopBarProps) {
  const {
    activeRoleLabel,
    availableRoles,
    activeCityName,
    unreadChatCount,
    unreadNotificationsCount,
  } = useTopBarState();

  return (
    <header className="sticky top-0 z-30 border-b border-hh-border/70 bg-hh-bg/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo href={ROUTES.PLAYER_HOME} />

          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.CHAT}
              aria-label="گفت‌وگوها"
              className="relative flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text transition hover:border-hh-purple"
            >
              <MessageCircle className="h-5 w-5" />
              {unreadChatCount > 0 ? (
                <span className="hh-tabular absolute -top-1.5 -start-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hh-pink px-1 text-[11px] font-bold text-hh-text">
                  {toPersianDigits(unreadChatCount)}
                </span>
              ) : null}
            </Link>

            <Link
              href={ROUTES.NOTIFICATIONS}
              aria-label="اعلان‌ها و محیط کاری"
              className="relative flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-text transition hover:border-hh-purple"
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationsCount > 0 ? (
                <span className="hh-tabular absolute -top-1.5 -start-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hh-pink px-1 text-[11px] font-bold text-hh-text">
                  {toPersianDigits(unreadNotificationsCount)}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-hh-muted">
          {availableRoles.length > 1 ? (
            <Link
              href={ROUTES.NOTIFICATIONS}
              className="inline-flex items-center gap-1 rounded-full bg-hh-surface px-2.5 py-1 text-hh-text transition hover:bg-hh-raised"
            >
              <span>{activeRoleLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-hh-muted" />
            </Link>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onOpenCityPicker}
            className="inline-flex items-center gap-1 rounded-full bg-hh-surface px-2.5 py-1 text-hh-muted transition hover:bg-hh-raised hover:text-hh-text"
          >
            <span>{activeCityName}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

