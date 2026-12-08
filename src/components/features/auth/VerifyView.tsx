'use client';

import { OtpErrorStateCard } from '@/components/modals/OtpErrorStateCard';
import { AuthShell } from '@/components/shells/AuthShell';
import { Button } from '@/components/ui/Button';
import { useVerifyPage } from '@/hooks/pages/auth/useVerifyPage';
import { cn, formatCountdownSeconds, toPersianDigits } from '@/lib/utils';

/**
 * M02 & X05 — تأیید شماره موبایل با کد ۵ رقمی (Thin View)
 */
export function VerifyView() {
  const {
    mobileNumber,
    digits,
    inputRefs,
    resendSecondsLeft,
    canResend,
    isVerifying,
    isResending,
    otpErrorState,
    setDigitAt,
    handleDigitKeyDown,
    handleVerify,
    handleResend,
    handleEditMobile,
  } = useVerifyPage();

  return (
    <AuthShell
      heroTitle="یک قدم تا شروع"
      heroSubtitle="کد تایید ۵ رقمی پیامک‌شده را وارد کنید تا وارد دنیای هم‌حریف شوید."
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="text-2xl font-extrabold text-hh-text">تأیید شماره موبایل</h1>
          <p className="text-sm text-hh-muted">
            کد ۵ رقمی به <span className="hh-tabular font-semibold text-hh-text">{toPersianDigits(mobileNumber)}</span> ارسال شد.
          </p>
          <button
            type="button"
            onClick={handleEditMobile}
            className="mt-1 self-start text-xs font-medium text-hh-purple hover:underline"
          >
            شماره اشتباه است؟ ویرایش شماره
          </button>
        </div>

        {/* 5-digit OTP boxes (LTR so box 0..4 matches digit order) */}
        <div dir="ltr" className="grid grid-cols-5 gap-2.5 sm:gap-3">
          {digits.map((digit, index) => (
            <input
              key={index}
              id={`otp-digit-${index}`}
              name={`otp-digit-${index}`}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={5}
              value={digit}
              onChange={(e) => setDigitAt(index, e.target.value)}
              onKeyDown={(e) => handleDigitKeyDown(index, e.key)}
              aria-label={`رقم ${index + 1} کد تایید`}
              className={cn(
                'hh-tabular h-14 w-full rounded-[var(--radius-sm)] border bg-hh-bg/70 text-center text-xl font-extrabold text-hh-text transition focus:border-hh-purple focus:outline-none',
                otpErrorState.hasError ? 'border-hh-red' : 'border-hh-border',
              )}
            />
          ))}
        </div>

        {/* Resend Countdown / Action */}
        <div className="flex items-center justify-center text-sm">
          {canResend ? (
            <button
              type="button"
              disabled={isResending}
              onClick={handleResend}
              className="font-semibold text-hh-purple hover:underline disabled:opacity-50"
            >
              {isResending ? 'در حال ارسال مجدد...' : 'ارسال مجدد کد تأیید'}
            </button>
          ) : (
            <span className="hh-tabular font-semibold text-hh-purple">
              {formatCountdownSeconds(resendSecondsLeft)} تا ارسال مجدد کد
            </span>
          )}
        </div>

        <Button
          type="button"
          fullWidth
          size="lg"
          isLoading={isVerifying}
          onClick={handleVerify}
        >
          تأیید و ادامه
        </Button>

        {/* X05 Error / Rate Limit Card */}
        <OtpErrorStateCard
          hasError={otpErrorState.hasError}
          isRateLimited={otpErrorState.isRateLimited}
          errorMessage={otpErrorState.errorMessage}
          cooldownSecondsLeft={otpErrorState.cooldownSecondsLeft}
          onEditNumber={handleEditMobile}
        />

        <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 px-3.5 py-2.5 text-center text-xs leading-6 text-hh-muted">
          محدودیت ارسال: حداکثر ۳ درخواست در ۱۰ دقیقه • اگر رمز عبورتان را فراموش کرده‌اید، با همین کد یک‌بارمصرف وارد حساب می‌شوید.
        </div>
      </div>
    </AuthShell>
  );
}

