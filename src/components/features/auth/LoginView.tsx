'use client';

import Link from 'next/link';

import { PasswordLoginPanel } from '@/components/modals/PasswordLoginPanel';
import { AuthShell } from '@/components/shells/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useLoginPage } from '@/hooks/pages/auth/useLoginPage';
import { cn } from '@/lib/utils';

/**
 * M01 & R04 — ورود و ثبت‌نام هم‌حریف (Thin View)
 */
export function LoginView() {
  const {
    activeTab,
    setActiveTab,
    showReferralInput,
    toggleReferralInput,
    recoveryNotice,
    otpError,
    otpForm,
    registerForm,
    passwordLogin,
    isSendingOtp,
    isRegistering,
    isGoogleLoading,
    handleOtpSubmit,
    handleRegisterSubmit,
    handleGoogleLogin,
  } = useLoginPage();

  return (
    <AuthShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">به جمع رقابت برگرد</h1>
          <p className="text-sm text-hh-muted">ورود و ثبت‌نام با شماره موبایل یا حساب کاربری</p>
        </div>

        {/* Tab Switcher: OTP / Password / Register */}
        <div className="grid grid-cols-3 gap-1.5 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('OTP')}
            className={cn(
              'rounded-[8px] py-2 text-xs font-semibold transition sm:text-sm',
              activeTab === 'OTP'
                ? 'bg-hh-raised text-hh-purple shadow-sm'
                : 'text-hh-muted hover:text-hh-text',
            )}
          >
            کد یک‌بارمصرف
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PASSWORD')}
            className={cn(
              'rounded-[8px] py-2 text-xs font-semibold transition sm:text-sm',
              activeTab === 'PASSWORD'
                ? 'bg-hh-raised text-hh-purple shadow-sm'
                : 'text-hh-muted hover:text-hh-text',
            )}
          >
            رمز عبور
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('REGISTER')}
            className={cn(
              'rounded-[8px] py-2 text-xs font-semibold transition sm:text-sm',
              activeTab === 'REGISTER'
                ? 'bg-hh-raised text-hh-purple shadow-sm'
                : 'text-hh-muted hover:text-hh-text',
            )}
          >
            ثبت‌نام سریع
          </button>
        </div>

        {recoveryNotice ? (
          <div className="rounded-[var(--radius-sm)] border border-hh-cyan/40 bg-hh-cyan/10 px-3.5 py-2.5 text-xs leading-6 text-hh-cyan">
            {recoveryNotice}
          </div>
        ) : null}

        {/* Tab 1: Mobile OTP */}
        {activeTab === 'OTP' ? (
          <form onSubmit={handleOtpSubmit} className="flex flex-col gap-4">
            <Input
              label="شماره موبایل"
              placeholder="09123456789"
              inputMode="tel"
              dir="ltr"
              className="hh-tabular text-end"
              hint="شماره موبایل ۱۱ رقمی خود را وارد کنید."
              error={otpForm.formState.errors.mobileNumber?.message}
              {...otpForm.register('mobileNumber')}
            />

            {showReferralInput ? (
              <Input
                label="کد معرف (اختیاری)"
                placeholder="کد دعوت دوستت را وارد کن"
                dir="ltr"
                className="text-end"
                error={otpForm.formState.errors.referralCode?.message}
                {...otpForm.register('referralCode')}
              />
            ) : (
              <button
                type="button"
                onClick={toggleReferralInput}
                className="self-start text-xs font-medium text-hh-cyan hover:underline"
              >
                + کد معرف دارم
              </button>
            )}

            {otpError ? (
              <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3.5 py-2.5 text-xs text-hh-red">
                {otpError}
              </div>
            ) : null}

            <Button type="submit" fullWidth size="lg" isLoading={isSendingOtp}>
              دریافت کد تأیید
            </Button>
          </form>
        ) : null}

        {/* Tab 2: Fixed Password Login (X10) */}
        {activeTab === 'PASSWORD' ? <PasswordLoginPanel controller={passwordLogin} /> : null}

        {/* Tab 3: Password Registration */}
        {activeTab === 'REGISTER' ? (
          <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3.5">
            <Input
              label="شماره موبایل"
              placeholder="09123456789"
              inputMode="tel"
              dir="ltr"
              className="hh-tabular text-end"
              error={registerForm.formState.errors.mobileNumber?.message}
              {...registerForm.register('mobileNumber')}
            />
            <Input
              label="نام نمایشی"
              placeholder="آرش محمدی"
              error={registerForm.formState.errors.displayName?.message}
              {...registerForm.register('displayName')}
            />
            <Input
              label="نام کاربری"
              placeholder="arash_pro"
              dir="ltr"
              className="text-end"
              error={registerForm.formState.errors.username?.message}
              {...registerForm.register('username')}
            />
            <Input
              label="رمز عبور"
              type="password"
              placeholder="حداقل ۸ کاراکتر"
              dir="ltr"
              className="text-end"
              error={registerForm.formState.errors.password?.message}
              {...registerForm.register('password')}
            />
            <Input
              label="کد معرف (اختیاری)"
              placeholder="کد دعوت دوستت"
              dir="ltr"
              className="text-end"
              error={registerForm.formState.errors.referralCode?.message}
              {...registerForm.register('referralCode')}
            />
            <Button type="submit" fullWidth size="lg" isLoading={isRegistering}>
              ایجاد حساب و ادامه
            </Button>
          </form>
        ) : null}

        {/* Gmail OAuth */}
        <Button
          type="button"
          variant="secondary"
          fullWidth
          size="lg"
          isLoading={isGoogleLoading}
          onClick={handleGoogleLogin}
          startIcon={
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
              />
            </svg>
          }
        >
          ورود با Gmail
        </Button>

        <p className="text-center text-xs text-hh-muted">
          با ادامه،{' '}
          <Link href={ROUTES.SUPPORT} className="text-hh-purple hover:underline">
            قوانین و حریم خصوصی هم‌حریف
          </Link>{' '}
          را می‌پذیرم.
        </p>
      </div>
    </AuthShell>
  );
}

