'use client';

import type { ReactNode } from 'react';

import { ADMIN_CONSOLE_NAV } from '@/components/features/admin/admin-nav';
import { SELLER_CONSOLE_NAV } from '@/components/features/seller/seller-nav';
import { VENUE_CONSOLE_NAV } from '@/components/features/venue-owner/venue-nav';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { useWorkspaceShellContext } from '@/hooks/shared/useShellNavigation';

import { ConsoleShell } from './ConsoleShell';
import { LandingShell } from './LandingShell';
import { OperatorShell } from './OperatorShell';
import { PlayerShell } from './PlayerShell';

export interface WorkspaceAwareShellProps {
  pageTitle?: string;
  pageSubtitle?: string;
  requireAuth?: boolean;
  children: ReactNode;
}

/**
 * Renders the appropriate workspace shell (Landing, Admin, Venue Owner,
 * Seller, Operator, or Player) so shared pages (/support, /notifications, /chat)
 * never drop an Admin, Operator, or Landing guest into the Player Panel.
 */
export function WorkspaceAwareShell({
  pageTitle,
  pageSubtitle,
  requireAuth = false,
  children,
}: WorkspaceAwareShellProps) {
  const { isChecking, shellKind } = useWorkspaceShellContext(requireAuth);

  if (isChecking) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-5xl bg-hh-bg px-4 py-10 text-hh-text">
        <CardListSkeleton count={3} />
      </div>
    );
  }

  switch (shellKind) {
    case 'LANDING':
      return <LandingShell>{children}</LandingShell>;
    case 'CONSOLE_ADMIN':
      return (
        <ConsoleShell
          consoleTitle="کنسول مدیریت پلتفرم"
          roleHeaderLabel="مدیر کل"
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          navItems={ADMIN_CONSOLE_NAV}
          requiredRole="ADMIN"
        >
          {children}
        </ConsoleShell>
      );
    case 'CONSOLE_VENUE':
      return (
        <ConsoleShell
          consoleTitle="میز کار مالک مجموعه"
          roleHeaderLabel="مالک مجموعه"
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          navItems={VENUE_CONSOLE_NAV}
          requiredRole="VENUE_OWNER"
        >
          {children}
        </ConsoleShell>
      );
    case 'CONSOLE_SELLER':
      return (
        <ConsoleShell
          consoleTitle="میز کار فروشنده"
          roleHeaderLabel="فروشنده فروشگاه"
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          navItems={SELLER_CONSOLE_NAV}
          requiredRole="SELLER"
        >
          {children}
        </ConsoleShell>
      );
    case 'OPERATOR':
      return <OperatorShell>{children}</OperatorShell>;
    default:
      return <PlayerShell>{children}</PlayerShell>;
  }
}
