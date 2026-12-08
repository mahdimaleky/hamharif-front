'use client';

import { Home, Newspaper, Search, Swords, User } from 'lucide-react';
import Link from 'next/link';

import { ROUTES } from '@/constants';
import { useShellNavigation } from '@/hooks/shared/useShellNavigation';
import { cn } from '@/lib/utils';

/**
 * Floating curved 5-tab RTL BottomNav matching `00 • HAMHARIF.png` & `M04` (Thin View).
 * Order (RTL right-to-left): خانه -> جستجو -> [رقابت] -> فید -> پروفایل
 */
export function BottomNav() {
  const { isRouteActive } = useShellNavigation();

  const items = [
    { href: ROUTES.PLAYER_HOME, label: 'خانه', icon: Home },
    { href: ROUTES.VENUES, label: 'جستجو', icon: Search },
    { href: ROUTES.COMPETE, label: 'رقابت', icon: Swords, isCenter: true },
    { href: ROUTES.FEED, label: 'فید', icon: Newspaper },
    { href: ROUTES.PROFILE, label: 'پروفایل', icon: User },
  ] as const;

  return (
    <nav
      aria-label="ناوبری اصلی موبایل"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-3 pb-3 lg:hidden"
    >
      <div className="relative flex h-16 items-center justify-around rounded-[var(--radius-lg)] border border-hh-border bg-hh-surface/95 px-2 shadow-2xl backdrop-blur-md">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href);

          if ('isCenter' in item && item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="hh-glow-pink -mt-7 flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-gradient-to-br from-hh-pink to-hh-cta-from text-hh-text ring-4 ring-hh-bg transition hover:brightness-110"
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-bold">{item.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition',
                active ? 'text-hh-pink' : 'text-hh-muted hover:text-hh-text',
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

