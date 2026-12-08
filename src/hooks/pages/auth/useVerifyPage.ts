'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ROUTES } from '@/constants';
import { useOtpErrorState } from '@/hooks/pages/modals/useOtpErrorState';
import { useSendOtpMutation, useVerifyOtpMutation } from '@/hooks/queries/useAuthQueries';
import { useCountdown } from '@/hooks/shared/useCountdown';
import { extractValidationErrors, resolveErrorMessage, toEnglishDigits } from '@/lib/utils';
import { ApiClientError } from '@/services/api-client';
import {
  getDefaultRouteForUser,
  isManagementUser,
  resolveSafeNextRoute,
  useWorkspaceStore,
} from '@/stores/workspace';

const OTP_LENGTH = 5;
const RESEND_SECONDS = 105; // 01:45 per Figma M02

export function useVerifyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mobileNumber = toEnglishDigits(searchParams.get('mobile') ?? '');
  const referralCode = searchParams.get('referral') ?? undefined;
  const nextUrl = searchParams.get('next');

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [resendKey, setResendKey] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const verifyOtpMutation = useVerifyOtpMutation();
  const sendOtpMutation = useSendOtpMutation();
  const otpErrorState = useOtpErrorState();
  const resendCountdown = useCountdown(RESEND_SECONDS + resendKey * 0);

  // Trigger fresh countdown when resendKey increments
  const [countdownSeed, setCountdownSeed] = useState(() => Date.now() + RESEND_SECONDS * 1000);
  const activeCountdown = useCountdown(new Date(countdownSeed).toISOString());

  useEffect(() => {
    if (!mobileNumber) {
      router.replace(ROUTES.LOGIN);
    }
  }, [mobileNumber, router]);

  const setDigitAt = useCallback(
    (index: number, rawValue: string) => {
      otpErrorState.clearError();
      const cleaned = toEnglishDigits(rawValue).replace(/\D/g, '');

      if (cleaned.length > 1) {
        const sliced = cleaned.slice(0, OTP_LENGTH).split('');
        setDigits((prev) => {
          const next = [...prev];
          for (let i = 0; i < OTP_LENGTH; i++) {
            next[i] = sliced[i] ?? '';
          }
          return next;
        });
        const focusIdx = Math.min(sliced.length, OTP_LENGTH - 1);
        inputRefs.current[focusIdx]?.focus();
        return;
      }

      setDigits((prev) => {
        const next = [...prev];
        next[index] = cleaned;
        return next;
      });

      if (cleaned && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otpErrorState],
  );

  const handleDigitKeyDown = useCallback(
    (index: number, key: string) => {
      if (key === 'Backspace' && !digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  const codeValue = digits.join('');

  const handleVerify = useCallback(async () => {
    if (codeValue.length !== OTP_LENGTH) {
      otpErrorState.reportInvalidOtp('لطفاً هر ۵ رقم کد تایید را کامل وارد کنید.');
      return;
    }

    try {
      const auth = await verifyOtpMutation.mutateAsync({
        mobileNumber,
        code: codeValue,
        referralCode: referralCode || undefined,
      });

      useWorkspaceStore.getState().syncFromUser(auth.user);

      const needsOnboarding =
        !isManagementUser(auth.user) &&
        (!auth.user.birthDate || auth.user.status === 'PENDING_VERIFICATION');
      if (needsOnboarding) {
        router.push(ROUTES.ONBOARDING);
        return;
      }
      if (nextUrl) {
        router.push(
          resolveSafeNextRoute(
            auth.user,
            nextUrl,
            useWorkspaceStore.getState().hasStoreOwnership,
          ),
        );
        return;
      }
      router.push(getDefaultRouteForUser(auth.user));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 429) {
        otpErrorState.reportRateLimit(600, resolveErrorMessage(err));
        return;
      }
      const fieldErrors = extractValidationErrors(err);
      const firstFieldError = fieldErrors.code || fieldErrors.mobileNumber;
      otpErrorState.reportInvalidOtp(firstFieldError || resolveErrorMessage(err));
    }
  }, [codeValue, mobileNumber, nextUrl, otpErrorState, referralCode, router, verifyOtpMutation]);

  const handleResend = useCallback(async () => {
    if (!activeCountdown.isExpired || otpErrorState.isCooldownActive) return;
    otpErrorState.clearError();
    try {
      await sendOtpMutation.mutateAsync({ mobileNumber });
      setCountdownSeed(Date.now() + RESEND_SECONDS * 1000);
      setResendKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 429) {
        otpErrorState.reportRateLimit(600, resolveErrorMessage(err));
        return;
      }
      const fieldErrors = extractValidationErrors(err);
      const firstFieldError = fieldErrors.code || fieldErrors.mobileNumber;
      otpErrorState.reportInvalidOtp(firstFieldError || resolveErrorMessage(err));
    }
  }, [activeCountdown.isExpired, mobileNumber, otpErrorState, sendOtpMutation]);

  const handleEditMobile = useCallback(() => {
    const query = new URLSearchParams({ mobile: mobileNumber });
    if (referralCode) query.set('referral', referralCode);
    router.push(`${ROUTES.LOGIN}?${query.toString()}`);
  }, [mobileNumber, referralCode, router]);

  return {
    mobileNumber,
    digits,
    codeValue,
    inputRefs,
    resendSecondsLeft: activeCountdown.secondsLeft || resendCountdown.secondsLeft * 0,
    canResend: activeCountdown.isExpired && !otpErrorState.isCooldownActive,
    isVerifying: verifyOtpMutation.isPending,
    isResending: sendOtpMutation.isPending,
    otpErrorState,
    setDigitAt,
    handleDigitKeyDown,
    handleVerify,
    handleResend,
    handleEditMobile,
  };
}

