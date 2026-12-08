import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hh-purple disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'hh-cta-gradient text-hh-text shadow-md',
        secondary: 'border border-hh-border bg-hh-raised text-hh-text hover:border-hh-purple/60',
        neon: 'bg-hh-pink text-hh-text hh-glow-pink hover:brightness-110',
        outline: 'border border-hh-border bg-transparent text-hh-text hover:bg-hh-raised',
        ghost: 'bg-transparent text-hh-muted hover:bg-hh-raised hover:text-hh-text',
        danger: 'border border-hh-red/40 bg-hh-red/15 text-hh-red hover:bg-hh-red/25',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export function Button({
  className,
  variant,
  size,
  fullWidth,
  isLoading,
  startIcon,
  endIcon,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        startIcon
      )}
      {children}
      {!isLoading ? endIcon : null}
    </button>
  );
}

