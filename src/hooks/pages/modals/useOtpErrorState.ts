'use client';

import { useCallback, useState } from 'react';

import { useCountdown } from '@/hooks/shared/useCountdown';

export interface OtpErrorState {
  hasError: boolean;
  isRateLimited: boolean;
  errorMessage: string | null;
}

/**
 * X05 — کد تأیید معتبر نیست / محدودیت نرخ ارسال (Rate Limit 3 in 10m)
 */
export function useOtpErrorState() {
  const [errorState, setErrorState] = useState<OtpErrorState>({
    hasError: false,
    isRateLimited: false,
    errorMessage: null,
  });
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const countdown = useCountdown(cooldownSeconds);

  const reportInvalidOtp = useCallback((message?: string) => {
    setErrorState({
      hasError: true,
      isRateLimited: false,
      errorMessage: message || 'کد واردشده اشتباه است یا اعتبارش تمام شده.',
    });
  }, []);

  const reportRateLimit = useCallback((retrySeconds = 600, message?: string) => {
    setCooldownSeconds(retrySeconds);
    setErrorState({
      hasError: true,
      isRateLimited: true,
      errorMessage:
        message ||
        'سقف ۳ درخواست در ۱۰ دقیقه تکمیل شده است. پس از پایان زمان اعلام‌شده دوباره تلاش کن.',
    });
  }, []);

  const clearError = useCallback(() => {
    setErrorState({
      hasError: false,
      isRateLimited: false,
      errorMessage: null,
    });
  }, []);

  return {
    ...errorState,
    cooldownSecondsLeft: countdown.secondsLeft,
    isCooldownActive: !countdown.isExpired && errorState.isRateLimited,
    reportInvalidOtp,
    reportRateLimit,
    clearError,
  };
}

