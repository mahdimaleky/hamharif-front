import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandLogo } from '@/components/shared/BrandLogo';
import { ROUTES } from '@/constants';

export interface AuthShellProps {
  children: ReactNode;
  heroTitle?: string;
  heroSubtitle?: string;
}

/**
 * Auth & Onboarding Shell matching `M01–M03` & `R04 • ورود دسکتاپ.png` (Thin View).
 */
export function AuthShell({
  children,
  heroTitle = 'رقابت از اینجا شروع می‌شود',
  heroSubtitle = 'بازی، ورزش و رفاقت؛ همه در یک اکوسیستم.',
}: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-hh-bg text-hh-text">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <BrandLogo href={ROUTES.LANDING} />
        <Link
          href={ROUTES.LANDING}
          className="text-sm font-medium text-hh-muted transition hover:text-hh-text"
        >
          بازگشت به خانه
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-10 sm:px-6">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-12">
          <section className="flex flex-col justify-center rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-6 sm:p-8 lg:col-span-5">
            {children}
          </section>

          <aside className="relative hidden overflow-hidden rounded-[var(--radius-lg)] border border-hh-border bg-hh-surface lg:col-span-7 lg:flex lg:flex-col lg:justify-end lg:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-arena.png"
              alt={heroTitle}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/45 to-transparent" />
            <div className="relative z-10 flex flex-col gap-2 text-start">
              <h2 className="text-3xl font-extrabold text-hh-text">{heroTitle}</h2>
              <p className="text-base text-hh-muted">{heroSubtitle}</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

