'use client';

import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import type { usePasswordLoginModal } from '@/hooks/pages/modals/usePasswordLoginModal';

export interface PasswordLoginPanelProps {
  controller: ReturnType<typeof usePasswordLoginModal>;
}

/**
 * X10 — ورود با رمز عبور ثابت + ارجاع فراموشی رمز به مسیر OTP (Thin View)
 */
export function PasswordLoginPanel({ controller }: PasswordLoginPanelProps) {
  const {
    form,
    showPassword,
    isAccountSuspended,
    formError,
    isSubmitting,
    togglePasswordVisibility,
    handleSubmit,
    handleForgotPasswordToOtp,
  } = controller;

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="نام کاربری، ایمیل یا موبایل"
        placeholder="arash_pro یا 09123456789"
        dir="ltr"
        className="text-end"
        error={errors.identifier?.message}
        {...register('identifier')}
      />

      <Input
        label="رمز عبور"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        dir="ltr"
        className="text-end"
        error={errors.password?.message}
        endSlot={
          <button
            type="button"
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'}
            className="text-hh-muted hover:text-hh-text"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
        {...register('password')}
      />

      {formError ? (
        <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3.5 py-2.5 text-xs text-hh-red">
          {formError}
        </div>
      ) : null}

      <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
        ورود
      </Button>

      <div className="flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={handleForgotPasswordToOtp}
          className="font-medium text-hh-purple hover:underline"
        >
          فراموشی رمز عبور (ورود با OTP)
        </button>
        <button
          type="button"
          onClick={handleForgotPasswordToOtp}
          className="text-hh-muted hover:text-hh-text"
        >
          ورود با کد یک‌بارمصرف
        </button>
      </div>

      {isAccountSuspended ? (
        <div className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-bg/60 p-3 text-center text-xs text-hh-gold">
          حساب تعلیق شده؟ برای اطلاع از علت با{' '}
          <Link href={ROUTES.SUPPORT} className="underline">
            پشتیبانی
          </Link>{' '}
          تماس بگیر.
        </div>
      ) : null}
    </form>
  );
}

