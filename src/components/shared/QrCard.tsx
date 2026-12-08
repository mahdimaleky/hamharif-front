'use client';

import { QRCodeSVG } from 'qrcode.react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export interface QrCardProps {
  value: string;
  title?: string;
  codeLabel?: string;
  subtitle?: string;
  size?: number;
  className?: string;
}

export function QrCard({
  value,
  title,
  codeLabel,
  subtitle,
  size = 188,
  className,
}: QrCardProps) {
  return (
    <Card className={cn('flex flex-col items-center gap-3 p-5 text-center', className)}>
      {title ? <h3 className="text-base font-bold text-hh-text">{title}</h3> : null}
      <div className="rounded-[var(--radius-sm)] bg-white p-3">
        <QRCodeSVG value={value} size={size} level="M" />
      </div>
      {codeLabel ? (
        <span className="hh-tabular rounded-full border border-hh-border bg-hh-raised px-3.5 py-1 text-xs font-bold tracking-wider text-hh-cyan">
          {codeLabel}
        </span>
      ) : null}
      {subtitle ? <p className="text-xs text-hh-muted">{subtitle}</p> : null}
    </Card>
  );
}

