'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { DOMAIN_DEFAULTS, ROUTES } from '@/constants';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import {
  useUpsertGameProfileMutation,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import {
  extractValidationErrors,
  jalaliPartsToIsoBirthDate,
  resolveErrorMessage,
  toEnglishDigits,
} from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { playerService } from '@/services/player.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import { getDefaultRouteForUser, isManagementUser } from '@/stores/workspace';
import type { GamingPlatformEnum, SkillLevelEnum } from '@/types';

export const PRESET_AVATARS = [
  { id: 'cyber', label: 'سایبر گیمر', url: '/images/avatar-cyber.png' },
  { id: 'pro', label: 'پروفایل حرفه‌ای', url: '/images/avatar-pro.png' },
  { id: 'wolf', label: 'گرگ نئونی', url: '/images/avatar-wolf.svg' },
] as const;

const identitySchema = z.object({
  displayName: z.string().trim().min(2, 'نام نمایشی حداقل ۲ کاراکتر باشد.').max(100),
  username: z
    .string()
    .trim()
    .min(3, 'نام کاربری حداقل ۳ کاراکتر باشد.')
    .max(50)
    .regex(/^[a-zA-Z0-9_]+$/, 'نام کاربری فقط می‌تواند شامل حروف لاتین، عدد و _ باشد.'),
  birthYear: z
    .string()
    .refine((v) => {
      const n = Number(toEnglishDigits(v));
      return Number.isInteger(n) && n >= 1310 && n <= 1405;
    }, 'سال تولد شمسی معتبر وارد کنید (مثلاً ۱۳۸۰).'),
  birthMonth: z
    .string()
    .refine((v) => {
      const n = Number(toEnglishDigits(v));
      return Number.isInteger(n) && n >= 1 && n <= 12;
    }, 'ماه تولد بین ۱ تا ۱۲ باشد.'),
  birthDay: z
    .string()
    .refine((v) => {
      const n = Number(toEnglishDigits(v));
      return Number.isInteger(n) && n >= 1 && n <= 31;
    }, 'روز تولد بین ۱ تا ۳۱ باشد.'),
  referralCode: z.string().trim().max(30).optional(),
});

export type OnboardingIdentityValues = z.infer<typeof identitySchema>;

export function useOnboardingPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const user = useAuthSessionStore((s) => s.user);
  const profileExtras = useAuthSessionStore((s) => s.profileExtras);
  const setUser = useAuthSessionStore((s) => s.setUser);
  const updateProfileExtras = useAuthSessionStore((s) => s.updateProfileExtras);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string>(
    profileExtras.avatarUrl || PRESET_AVATARS[0].url,
  );
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarAttachmentId, setAvatarAttachmentId] = useState<string | null>(null);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>('');
  const [skillLevel, setSkillLevel] = useState<SkillLevelEnum>('INTERMEDIATE');
  const [inGameIdentifier, setInGameIdentifier] = useState('');
  const [platform, setPlatform] = useState<GamingPlatformEnum>('PLAYSTATION');
  const [platformUsername, setPlatformUsername] = useState('');
  const [computedAge, setComputedAge] = useState<number | null>(null);
  const [birthDateIso, setBirthDateIso] = useState<string | null>(null);
  const [isSavingStep2, setIsSavingStep2] = useState(false);
  const [step2FieldErrors, setStep2FieldErrors] = useState<Record<string, string>>({});

  const gamesQuery = useGamesQuery();
  const upsertGameMutation = useUpsertGameProfileMutation();
  const avatarUpload = useAttachmentUpload();

  const identityForm = useForm<OnboardingIdentityValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: {
      displayName: user?.displayName ?? '',
      username: user?.username ?? '',
      birthYear: '1380',
      birthMonth: '06',
      birthDay: '15',
      referralCode: '',
    },
  });

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl && avatarPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const handleSelectPresetAvatar = useCallback(
    (url: string) => {
      setAvatarLoadFailed(false);
      setAvatarPreviewUrl(null);
      setAvatarAttachmentId(null);
      setSelectedAvatarUrl(url);
      updateProfileExtras({ avatarUrl: url });
    },
    [updateProfileExtras],
  );

  const handleAvatarFileChange = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const localPreview = URL.createObjectURL(file);
      setAvatarLoadFailed(false);
      setAvatarPreviewUrl(localPreview);

      const uploaded = await avatarUpload.uploadFile({
        file,
        type: 'PLAYER_AVATAR',
        entityType: user?.id ? 'PLAYER' : undefined,
        entityId: user?.id,
        isPrimary: true,
      });
      if (uploaded) {
        setAvatarAttachmentId(uploaded.id);
        const resolvedUrl = uploaded.url || localPreview;
        setSelectedAvatarUrl(resolvedUrl);
        updateProfileExtras({ avatarUrl: resolvedUrl });
        showToast('تصویر پروفایل بارگذاری و انتخاب شد.', { variant: 'success' });
      }
    },
    [avatarUpload, showToast, updateProfileExtras, user?.id],
  );

  const handleAvatarError = useCallback(() => {
    setAvatarLoadFailed(true);
  }, []);

  const displayAvatarUrl = avatarLoadFailed
    ? PRESET_AVATARS[0].url
    : avatarPreviewUrl || selectedAvatarUrl || PRESET_AVATARS[0].url;

  const handleStep1Submit = identityForm.handleSubmit(async (values) => {
    const birth = jalaliPartsToIsoBirthDate(
      Number(toEnglishDigits(values.birthYear)),
      Number(toEnglishDigits(values.birthMonth)),
      Number(toEnglishDigits(values.birthDay)),
    );
    if (!birth) {
      identityForm.setError('birthDay', { message: 'تاریخ تولد شمسی نامعتبر است.' });
      return;
    }

    setBirthDateIso(birth.isoDate);
    setComputedAge(birth.age);

    const finalAvatar =
      selectedAvatarUrl || avatarPreviewUrl || PRESET_AVATARS[0].url;

    if (avatarAttachmentId && user?.id) {
      await avatarUpload.attachPending([avatarAttachmentId], 'PLAYER', user.id);
    }

    updateProfileExtras({ avatarUrl: finalAvatar });

    if (user) {
      setUser({
        ...user,
        displayName: values.displayName.trim(),
        username: values.username.trim(),
        birthDate: birth.isoDate,
      });
    }

    setStep(2);
  });

  const handleStep2Submit = useCallback(async () => {
    setIsSavingStep2(true);
    setStep2FieldErrors({});
    try {
      if (platformUsername.trim()) {
        await playerService.addPlatformAccount({
          platform,
          platformUsername: platformUsername.trim(),
        });
      }
      if (selectedGameId) {
        await upsertGameMutation.mutateAsync({
          gameId: selectedGameId,
          skillLevel,
          inGameIdentifier: inGameIdentifier.trim() || undefined,
        });
      }
      setStep(3);
    } catch (err) {
      setStep2FieldErrors(extractValidationErrors(err));
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsSavingStep2(false);
    }
  }, [
    inGameIdentifier,
    platform,
    platformUsername,
    selectedGameId,
    showToast,
    skillLevel,
    upsertGameMutation,
  ]);

  const handleSkipToStep3 = useCallback(() => {
    setStep(3);
  }, []);

  const handleFinish = useCallback(
    (goToGuardian = false) => {
      if (goToGuardian) {
        router.push(ROUTES.GUARDIAN_HOME);
        return;
      }
      router.push(isManagementUser(user) ? getDefaultRouteForUser(user) : ROUTES.PLAYER_HOME);
    },
    [router, user],
  );

  const isMandatoryGuardianAge = useMemo(
    () => computedAge !== null && computedAge < DOMAIN_DEFAULTS.GUARDIAN_MANDATORY_AGE_THRESHOLD,
    [computedAge],
  );

  const isMinorUnder18 = useMemo(
    () => computedAge !== null && computedAge < 18,
    [computedAge],
  );

  const refetchGames = useCallback(() => {
    void gamesQuery.refetch();
  }, [gamesQuery]);

  return {
    step,
    setStep,
    identityForm,
    selectedAvatarUrl,
    displayAvatarUrl,
    setSelectedAvatarUrl: handleSelectPresetAvatar,
    handleAvatarError,
    isUploadingAvatar: avatarUpload.isUploading,
    handleAvatarFileChange,
    games: gamesQuery.data ?? [],
    isLoadingGames: gamesQuery.isLoading || gamesQuery.isFetching,
    isGamesError: gamesQuery.isError,
    refetchGames,
    selectedGameId,
    setSelectedGameId,
    skillLevel,
    setSkillLevel,
    inGameIdentifier,
    setInGameIdentifier,
    platform,
    setPlatform,
    platformUsername,
    setPlatformUsername,
    computedAge,
    birthDateIso,
    isMandatoryGuardianAge,
    isMinorUnder18,
    isSavingStep2,
    step2FieldErrors,
    handleStep1Submit,
    handleStep2Submit,
    handleSkipToStep3,
    handleFinish,
  };
}
