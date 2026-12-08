import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}

/**
 * Empty state card matching `X04 • اتصال و نصب PWA.png` ("نتیجه‌ای پیدا نشد").
 */
export function EmptyState({
  title = 'نتیجه‌ای پیدا نشد',
  description = 'فیلترها را تغییر بده یا محدوده جستجو را وسیع‌تر کن.',
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn('flex flex-col items-center gap-3 p-6 text-center', className)}>
      {icon ? <div className="text-hh-muted">{icon}</div> : null}
      <h3 className="text-lg font-bold text-hh-text">{title}</h3>
      <p className="max-w-sm text-sm text-hh-muted">{description}</p>
      {actionLabel && onAction ? (
        <Button onClick={onAction} className="mt-2 min-w-44">
          {actionLabel}
        </Button>
      ) : null}
    </Card>
  );
}

