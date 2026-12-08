'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/constants';
import { usePasswordLoginModal } from '@/hooks/pages/modals/usePasswordLoginModal';
import {
  useGoogleAuthMutation,
  useRegisterPasswordMutation,
  useSendOtpMutation,
} from '@/hooks/queries/useAuthQueries';
import {
  applyFormValidationErrors,
  resolveErrorMessage,
  toEnglishDigits,
} from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { ApiClientError } from '@/services/api-client';
import {
  getDefaultRouteForUser,
  isManagementUser,
  resolveSafeNextRoute,
  useWorkspaceStore,
} from '@/stores/workspace';
import type { UserSummaryResponse } from '@/types';

export type AuthTabMode = 'OTP' | 'PASSWORD' | 'REGISTER';

const otpMobileSchema = z.object({
  mobileNumber: z
    .string()
    .transform((v) => toEnglishDigits(v.replace(/\s+/g, '')))
    .refine((v) => /^09\d{9}$/.test(v), 'شماره موبایل ۱۱ رقمی معتبر وارد کنید (مثال: 09123456789).'),
  referralCode: z.string().trim().max(30).optional(),
});

const registerSchema = z.object({
  mobileNumber: z
    .string()
    .transform((v) => toEnglishDigits(v.replace(/\s+/g, '')))
    .refine((v) => /^09\d{9}$/.test(v), 'شماره موبایل ۱۱ رقمی معتبر وارد کنید.'),
  displayName: z.string().trim().min(2, 'نام نمایشی حداقل ۲ کاراکتر باشد.').max(100),
  username: z
    .string()
    .trim()
    .min(3, 'نام کاربری حداقل ۳ کاراکتر باشد.')
    .max(50)
    .regex(/^[a-zA-Z0-9_]+$/, 'نام کاربری فقط شامل حروف انگلیسی، عدد و _ باشد.'),
  password: z.string().min(8, 'رمز عبور حداقل ۸ کاراکتر باشد.').max(100),
  referralCode: z.string().trim().max(30).optional(),
});

export type OtpMobileFormValues = z.infer<typeof otpMobileSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

export function useLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const initialTab = searchParams.get('mode') === 'password' ? 'PASSWORD' : 'OTP';
  const initialMobile = searchParams.get('mobile') ?? '';
  const initialReferral = searchParams.get('referral') ?? '';
  const nextUrl = searchParams.get('next');

  const [activeTab, setActiveTab] = useState<AuthTabMode>(initialTab);
  const [showReferralInput, setShowReferralInput] = useState(Boolean(initialReferral));
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  const sendOtpMutation = useSendOtpMutation();
  const registerMutation = useRegisterPasswordMutation();
  const googleAuthMutation = useGoogleAuthMutation();

  const otpForm = useForm<OtpMobileFormValues>({
    resolver: zodResolver(otpMobileSchema),
    defaultValues: {
      mobileNumber: initialMobile,
      referralCode: initialReferral,
    },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      mobileNumber: initialMobile,
      displayName: '',
      username: '',
      password: '',
      referralCode: initialReferral,
    },
  });

  const navigateAfterLogin = useCallback(
    (user?: UserSummaryResponse | null, needsOnboarding = false) => {
      if (user) {
        useWorkspaceStore.getState().syncFromUser(user);
      }

      if (needsOnboarding && !isManagementUser(user ?? null)) {
        router.push(ROUTES.ONBOARDING);
        return;
      }
      if (nextUrl) {
        router.push(
          resolveSafeNextRoute(
            user ?? null,
            nextUrl,
            useWorkspaceStore.getState().hasStoreOwnership,
          ),
        );
        return;
      }
      router.push(getDefaultRouteForUser(user ?? null));
    },
    [nextUrl, router],
  );

  const switchToOtpRecovery = useCallback(
    (prefillMobile?: string) => {
      setActiveTab('OTP');
      if (prefillMobile) {
        otpForm.setValue('mobileNumber', prefillMobile);
      }
      setRecoveryNotice(
        'برای بازیابی دسترسی حساب، کافی است با کد یک‌بارمصرف پیامکی (OTP) وارد شوید.',
      );
    },
    [otpForm],
  );

  const passwordLogin = usePasswordLoginModal({
    onSuccessLogin: navigateAfterLogin,
    onSwitchToOtpRecovery: switchToOtpRecovery,
  });

  const handleOtpSubmit = otpForm.handleSubmit(async (values) => {
    setOtpError(null);
    const mobile = toEnglishDigits(values.mobileNumber.replace(/\s+/g, ''));
    const referral = values.referralCode?.trim();

    try {
      await sendOtpMutation.mutateAsync({ mobileNumber: mobile });
      const query = new URLSearchParams({ mobile });
      if (referral) query.set('referral', referral);
      if (nextUrl && nextUrl.startsWith('/')) query.set('next', nextUrl);
      router.push(`${ROUTES.VERIFY}?${query.toString()}`);
    } catch (err) {
      applyFormValidationErrors(err, otpForm.setError, ['mobileNumber', 'referralCode']);
      if (err instanceof ApiClientError && err.status === 429) {
        setOtpError('تعداد درخواست کد تایید بیش از حد مجاز است (حداکثر ۳ بار در ۱۰ دقیقه).');
        return;
      }
      setOtpError(resolveErrorMessage(err));
    }
  });

  const handleRegisterSubmit = registerForm.handleSubmit(async (values) => {
    try {
      const auth = await registerMutation.mutateAsync({
        mobileNumber: toEnglishDigits(values.mobileNumber.replace(/\s+/g, '')),
        displayName: values.displayName.trim(),
        username: values.username.trim(),
        password: values.password,
        referralCode: values.referralCode?.trim() || undefined,
      });
      navigateAfterLogin(auth.user, true);
    } catch (err) {
      applyFormValidationErrors(err, registerForm.setError, [
        'mobileNumber',
        'displayName',
        'username',
        'password',
        'referralCode',
      ]);
    }
  });

  const handleGoogleLogin = useCallback(async () => {
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      showToast(
        'ورود با Google در تنظیمات محیطی این سرور فعال نشده است؛ لطفاً از ورود با کد یک‌بارمصرف یا رمز عبور استفاده کنید.',
        { variant: 'info' },
      );
      return;
    }

    const googleAccounts = (
      window as Window & {
        google?: {
          accounts?: {
            id?: {
              initialize: (cfg: {
                client_id: string;
                callback: (resp: { credential?: string }) => void;
              }) => void;
              prompt: () => void;
            };
          };
        };
      }
    ).google?.accounts?.id;

    if (!googleAccounts) {
      showToast('اسکریپت Google Sign-In در حال حاضر در دسترس نیست.', { variant: 'warning' });
      return;
    }

    googleAccounts.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        if (!response.credential) return;
        try {
          const auth = await googleAuthMutation.mutateAsync({
            idToken: response.credential,
            referralCode: otpForm.getValues('referralCode')?.trim() || undefined,
          });
          navigateAfterLogin(auth.user, !auth.user.birthDate);
        } catch {
          // Handled via toast
        }
      },
    });
    googleAccounts.prompt();
  }, [googleAuthMutation, navigateAfterLogin, otpForm, showToast]);

  const toggleReferralInput = useCallback(() => {
    setShowReferralInput((prev) => !prev);
  }, []);

  return {
    activeTab,
    setActiveTab,
    showReferralInput,
    toggleReferralInput,
    recoveryNotice,
    otpError,
    otpForm,
    registerForm,
    passwordLogin,
    isSendingOtp: sendOtpMutation.isPending,
    isRegistering: registerMutation.isPending,
    isGoogleLoading: googleAuthMutation.isPending,
    handleOtpSubmit,
    handleRegisterSubmit,
    handleGoogleLogin,
  };
}

