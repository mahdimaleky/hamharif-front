import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface HorizontalRailProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function HorizontalRail({ title, action, children, className }: HorizontalRailProps) {
  return (
    <section className={cn('flex flex-col gap-3', className)}>
      {title || action ? (
        <div className="flex items-center justify-between gap-2">
          {title ? <h2 className="text-lg font-bold text-hh-text sm:text-xl">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      <div className="hh-rail flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {children}
      </div>
    </section>
  );
}

export interface ImageCardProps {
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  badge?: ReactNode;
  footer?: ReactNode;
  className?: string;
  aspectClassName?: string;
}

export function ImageCard({
  title,
  subtitle,
  imageUrl,
  badge,
  footer,
  className,
  aspectClassName = 'aspect-[16/10]',
}: ImageCardProps) {
  return (
    <article
      className={cn(
        'group overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface transition hover:border-hh-purple/60',
        className,
      )}
    >
      <div className={cn('relative w-full overflow-hidden bg-hh-raised', aspectClassName)}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-hh-purple/25 via-hh-surface to-hh-pink/20 text-xs text-hh-muted">
            HAMHARIF
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg/85 via-transparent to-transparent" />
        {badge ? <div className="absolute top-3 start-3">{badge}</div> : null}
      </div>
      <div className="flex flex-col gap-1.5 p-4 text-start">
        <h3 className="line-clamp-1 text-base font-bold text-hh-text">{title}</h3>
        {subtitle ? <p className="line-clamp-2 text-xs text-hh-muted">{subtitle}</p> : null}
        {footer ? <div className="mt-2 pt-2 border-t border-hh-border/70">{footer}</div> : null}
      </div>
    </article>
  );
}

