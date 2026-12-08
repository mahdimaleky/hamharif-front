import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'raised' | 'hero';
}

export function Card({ className, variant = 'surface', ...props }: CardProps) {
  const variantClasses = {
    surface: 'rounded-[var(--radius-md)] border border-hh-border bg-hh-surface',
    raised: 'rounded-[var(--radius-md)] border border-hh-border bg-hh-raised',
    hero: 'rounded-[var(--radius-lg)] border border-hh-border bg-hh-surface',
  }[variant];

  return <div className={cn(variantClasses, className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 p-5 pb-3', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-bold text-hh-text', className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-hh-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-0', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center justify-between gap-3 p-5 pt-0', className)}
      {...props}
    />
  );
}

