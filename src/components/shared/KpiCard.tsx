import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export type KpiTone = 'cyan' | 'purple' | 'gold' | 'green' | 'red' | 'pink';

const TONE_TEXT: Record<KpiTone, string> = {
  cyan: 'text-hh-cyan',
  purple: 'text-hh-purple',
  gold: 'text-hh-gold',
  green: 'text-hh-green',
  red: 'text-hh-red',
  pink: 'text-hh-pink',
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  tone?: KpiTone;
  icon?: ReactNode;
  className?: string;
}

export function KpiCard({
  label,
  value,
  subtitle,
  tone = 'cyan',
  icon,
  className,
}: KpiCardProps) {
  return (
    <Card className={cn('flex flex-col justify-between gap-2 p-4 sm:p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-hh-muted sm:text-sm">{label}</span>
        {icon ? <span className="text-hh-muted">{icon}</span> : null}
      </div>
      <div className={cn('hh-tabular text-2xl font-extrabold sm:text-3xl', TONE_TEXT[tone])}>
        {value}
      </div>
      {subtitle ? <p className="text-xs text-hh-muted">{subtitle}</p> : null}
    </Card>
  );
}

