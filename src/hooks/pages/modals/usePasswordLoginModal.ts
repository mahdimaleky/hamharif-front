'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { usePasswordLoginMutation } from '@/hooks/queries/useAuthQueries';
import {
  applyFormValidationErrors,
  resolveErrorMessage,
  toEnglishDigits,
} from '@/lib/utils';
import { ApiClientError } from '@/services/api-client';
import type { UserSummaryResponse } from '@/types';

const passwordLoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'نام کاربری، ایمیل یا شماره موبایل را وارد کنید.'),
  password: z.string().min(1, 'رمز عبور را وارد کنید.'),
});

export type PasswordLoginFormValues = z.infer<typeof passwordLoginSchema>;

/**
 * X10 — ورود با رمز عبور ثابت + ارجاع فراموشی رمز به مسیر OTP
 * (Backend has no forgot-password endpoint; recovery uses OTP login.)
 */
export function usePasswordLoginModal(options: {
  onSuccessLogin: (user?: UserSummaryResponse | null, isNewOrIncomplete?: boolean) => void;
  onSwitchToOtpRecovery: (prefillMobile?: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [isAccountSuspended, setIsAccountSuspended] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loginMutation = usePasswordLoginMutation();

  const form = useForm<PasswordLoginFormValues>({
    resolver: zodResolver(passwordLoginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    setIsAccountSuspended(false);

    try {
      const result = await loginMutation.mutateAsync({
        identifier: toEnglishDigits(values.identifier.trim()),
        password: values.password,
      });

      if (result.user.status === 'BLOCKED') {
        setIsAccountSuspended(true);
        return;
      }

      options.onSuccessLogin(result.user, result.user.status === 'PENDING_VERIFICATION');
    } catch (err) {
      applyFormValidationErrors(err, form.setError, ['identifier', 'password']);
      if (err instanceof ApiClientError && err.status === 403) {
        setIsAccountSuspended(true);
      }
      setFormError(resolveErrorMessage(err));
    }
  });

  const handleForgotPasswordToOtp = useCallback(() => {
    const raw = toEnglishDigits(form.getValues('identifier').trim());
    const maybeMobile = /^09\d{9}$/.test(raw) ? raw : undefined;
    options.onSwitchToOtpRecovery(maybeMobile);
  }, [form, options]);

  return {
    form,
    showPassword,
    isAccountSuspended,
    formError,
    isSubmitting: loginMutation.isPending,
    togglePasswordVisibility,
    handleSubmit,
    handleForgotPasswordToOtp,
  };
}

