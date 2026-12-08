import Link from 'next/link';

import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';

export interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  href = ROUTES.LANDING,
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hh-purple/20 text-xl font-extrabold text-hh-purple">
        H
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-extrabold text-hh-text sm:text-lg">هم‌حریف</span>
        {!compact ? (
          <span className="text-[10px] font-semibold tracking-wider text-hh-purple">
            HAMHARIF
          </span>
        ) : null}
      </span>
    </Link>
  );
}

