import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        purple: 'border-hh-purple/35 bg-hh-purple/15 text-hh-purple',
        pink: 'border-hh-pink/35 bg-hh-pink/15 text-hh-pink',
        cyan: 'border-hh-cyan/35 bg-hh-cyan/15 text-hh-cyan',
        green: 'border-hh-green/35 bg-hh-green/15 text-hh-green',
        gold: 'border-hh-gold/35 bg-hh-gold/15 text-hh-gold',
        red: 'border-hh-red/35 bg-hh-red/15 text-hh-red',
        neutral: 'border-hh-border bg-hh-raised text-hh-muted',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> { }

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

