'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format as formatJalaliDate, isValid, parseISO } from 'date-fns-jalali';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { ROUTES } from '@/constants';
import { PRESET_AVATARS } from '@/hooks/pages/auth/useOnboardingPage';
import {
  useCitiesQuery,
  useDistrictsQuery,
  useLogoutMutation,
  usePlayerAvatarQuery,
  useProvincesQuery,
} from '@/hooks/queries/useAuthQueries';
import {
  useLoyaltyAccountQuery,
  useWalletQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import {
  useMyGameProfilesQuery,
  useMyPassportQuery,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { useGeolocation } from '@/hooks/shared/useGeolocation';
import { jalaliPartsToIsoBirthDate, toEnglishDigits } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { guardianService } from '@/services/guardian.service';
import { playerService } from '@/services/player.service';
import { socialService } from '@/services/social.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import { useWorkspaceStore } from '@/stores/workspace';
import type { PlayerPassportResponse } from '@/types';

export type ProfileTab = 'GAMES' | 'TITLES' | 'ABOUT';

function splitIsoToJalaliParts(isoDate?: string): {
  year: string;
  month: string;
  day: string;
} {
  if (!isoDate) return { year: '', month: '', day: '' };
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return { year: '', month: '', day: '' };
  const formatted = formatJalaliDate(parsed, 'yyyy/MM/dd');
  const [year = '', month = '', day = ''] = formatted.split('/');
  return { year, month, day };
}

export function useProfilePassportPage(options?: {
  userId?: string;
  initialPassport?: PlayerPassportResponse | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const storedUser = useAuthSessionStore((s) => s.user);
  const profileExtras = useAuthSessionStore((s) => s.profileExtras);
  const setUser = useAuthSessionStore((s) => s.setUser);
  const updateProfileExtras = useAuthSessionStore((s) => s.updateProfileExtras);
  const setActiveCity = useWorkspaceStore((s) => s.setActiveCity);
  const resetWorkspace = useWorkspaceStore((s) => s.resetWorkspace);

  const [activeTab, setActiveTab] = useState<ProfileTab>('GAMES');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const isOwnProfile = !options?.userId || options.userId === storedUser?.id;
  const targetUserId = options?.userId ?? storedUser?.id;

  const myPassportQuery = useMyPassportQuery(isOwnProfile && Boolean(accessToken));
  const publicPassportQuery = useQuery({
    queryKey: ['players', options?.userId ?? '', 'passport'],
    queryFn: () => playerService.getPlayerPassport(options!.userId!),
    enabled: !isOwnProfile && Boolean(options?.userId),
  });

  const primaryAvatarQuery = usePlayerAvatarQuery(targetUserId, Boolean(targetUserId));

  const myGamesQuery = useMyGameProfilesQuery(isOwnProfile && Boolean(accessToken));
  const publicGamesQuery = useQuery({
    queryKey: ['players', options?.userId ?? '', 'game-profiles'],
    queryFn: () => playerService.getPlayerGameProfiles(options!.userId!),
    enabled: !isOwnProfile && Boolean(options?.userId),
  });

  const titlesQuery = useQuery({
    queryKey: ['players', options?.userId ?? 'me', 'titles'],
    queryFn: () =>
      isOwnProfile
        ? playerService.getMyTitles()
        : playerService.getPlayerTitles(options!.userId!),
    enabled: isOwnProfile ? Boolean(accessToken) : Boolean(options?.userId),
  });

  const walletQuery = useWalletQuery(isOwnProfile && Boolean(accessToken));
  const loyaltyQuery = useLoyaltyAccountQuery(isOwnProfile && Boolean(accessToken));

  const collectionQuery = useQuery({
    queryKey: ['players', targetUserId ?? 'me', 'collection-showcase'],
    queryFn: () =>
      isOwnProfile
        ? playerService.getMyCollection({ page: 0, size: 6 })
        : playerService.getPlayerCollection(options!.userId!, { page: 0, size: 6 }),
    enabled: isOwnProfile ? Boolean(accessToken) : Boolean(options?.userId),
  });

  const userPostsQuery = useQuery({
    queryKey: ['social', 'posts', 'user', targetUserId ?? ''],
    queryFn: () => socialService.listUserPosts(targetUserId!, { page: 0, size: 5 }),
    enabled: Boolean(targetUserId),
  });

  const minorSafetyQuery = useQuery({
    queryKey: ['minors', 'safety-limits'],
    queryFn: () => guardianService.getMinorSafetyLimits(),
    enabled: isOwnProfile && Boolean(accessToken),
    retry: false,
  });

  const passport = isOwnProfile
    ? (myPassportQuery.data ?? options?.initialPassport ?? null)
    : (publicPassportQuery.data ?? options?.initialPassport ?? null);

  // Avatar preview & upload state
  const avatarUpload = useAttachmentUpload();
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl && avatarPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  // Editable Profile Form State
  const initialBirth = splitIsoToJalaliParts(storedUser?.birthDate);
  const [draftDisplayName, setDraftDisplayName] = useState(
    passport?.displayName || storedUser?.displayName || '',
  );
  const [draftBio, setDraftBio] = useState(profileExtras.bio ?? '');
  const [draftBirthYear, setDraftBirthYear] = useState(initialBirth.year);
  const [draftBirthMonth, setDraftBirthMonth] = useState(initialBirth.month);
  const [draftBirthDay, setDraftBirthDay] = useState(initialBirth.day);
  const [selectedProvinceId, setSelectedProvinceId] = useState(profileExtras.provinceId ?? '');
  const [selectedCityId, setSelectedCityId] = useState(profileExtras.cityId ?? '');
  const [selectedDistrictId, setSelectedDistrictId] = useState(profileExtras.districtId ?? '');
  const [draftLatitude, setDraftLatitude] = useState(
    profileExtras.latitude !== undefined ? String(profileExtras.latitude) : '',
  );
  const [draftLongitude, setDraftLongitude] = useState(
    profileExtras.longitude !== undefined ? String(profileExtras.longitude) : '',
  );
  const [profileFieldErrors, setProfileFieldErrors] = useState<Record<string, string>>({});
  const geolocation = useGeolocation(
    profileExtras.latitude !== undefined && profileExtras.longitude !== undefined
      ? { latitude: profileExtras.latitude, longitude: profileExtras.longitude }
      : null,
  );

  const provincesQuery = useProvincesQuery();
  const citiesQuery = useCitiesQuery(selectedProvinceId || undefined);
  const districtsQuery = useDistrictsQuery(selectedCityId || undefined);

  const openProfileEditor = useCallback(() => {
    const birthParts = splitIsoToJalaliParts(storedUser?.birthDate);
    setDraftDisplayName(passport?.displayName || storedUser?.displayName || '');
    setDraftBio(profileExtras.bio ?? '');
    setDraftBirthYear(birthParts.year);
    setDraftBirthMonth(birthParts.month);
    setDraftBirthDay(birthParts.day);
    setSelectedProvinceId(profileExtras.provinceId ?? '');
    setSelectedCityId(profileExtras.cityId ?? '');
    setSelectedDistrictId(profileExtras.districtId ?? '');
    setDraftLatitude(profileExtras.latitude !== undefined ? String(profileExtras.latitude) : '');
    setDraftLongitude(profileExtras.longitude !== undefined ? String(profileExtras.longitude) : '');
    setIsEditingProfile(true);
  }, [
    passport?.displayName,
    profileExtras.bio,
    profileExtras.cityId,
    profileExtras.districtId,
    profileExtras.latitude,
    profileExtras.longitude,
    profileExtras.provinceId,
    storedUser?.birthDate,
    storedUser?.displayName,
  ]);

  const handleProvinceChange = useCallback((provinceId: string) => {
    setSelectedProvinceId(provinceId);
    setSelectedCityId('');
    setSelectedDistrictId('');
  }, []);

  const handleCityChange = useCallback((cityId: string) => {
    setSelectedCityId(cityId);
    setSelectedDistrictId('');
  }, []);

  const handleSelectPresetAvatar = useCallback(
    (url: string) => {
      setAvatarLoadFailed(false);
      setAvatarPreviewUrl(null);
      updateProfileExtras({ avatarUrl: url });
      showToast('آواتار انتخاب شد.', { variant: 'success' });
    },
    [showToast, updateProfileExtras],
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
        entityType: storedUser?.id ? 'PLAYER' : undefined,
        entityId: storedUser?.id,
        isPrimary: true,
      });

      if (uploaded) {
        const finalUrl = uploaded.url || localPreview;
        updateProfileExtras({ avatarUrl: finalUrl });
        if (storedUser?.id) {
          void queryClient.invalidateQueries({
            queryKey: ['attachments', 'PLAYER', storedUser.id, 'PLAYER_AVATAR'],
          });
        }
        showToast('تصویر پروفایل با موفقیت بارگذاری شد.', { variant: 'success' });
      }
    },
    [avatarUpload, queryClient, showToast, storedUser, updateProfileExtras],
  );

  const handleAvatarError = useCallback(() => {
    setAvatarLoadFailed(true);
  }, []);

  const handleDetectLocation = useCallback(async () => {
    const nextCoords = await geolocation.requestLocation();
    if (nextCoords) {
      setDraftLatitude(String(nextCoords.latitude));
      setDraftLongitude(String(nextCoords.longitude));
      showToast('مختصات مکانی فعلی دریافت شد.', { variant: 'success' });
    } else if (geolocation.error) {
      showToast(geolocation.error, { variant: 'warning' });
    }
  }, [geolocation, showToast]);

  const handleSaveProfile = useCallback(() => {
    setProfileFieldErrors({});
    const cleanName = draftDisplayName.trim();
    if (cleanName.length < 2) {
      setProfileFieldErrors({ displayName: 'نام نمایشی باید حداقل ۲ کاراکتر باشد.' });
      showToast('نام نمایشی باید حداقل ۲ کاراکتر باشد.', { variant: 'warning' });
      return;
    }

    let nextBirthDate = storedUser?.birthDate;
    if (draftBirthYear.trim() || draftBirthMonth.trim() || draftBirthDay.trim()) {
      const converted = jalaliPartsToIsoBirthDate(
        Number(toEnglishDigits(draftBirthYear)),
        Number(toEnglishDigits(draftBirthMonth)),
        Number(toEnglishDigits(draftBirthDay)),
      );
      if (!converted) {
        setProfileFieldErrors({ birthDay: 'تاریخ تولد شمسی واردشده معتبر نیست.' });
        showToast('تاریخ تولد شمسی واردشده معتبر نیست.', { variant: 'warning' });
        return;
      }
      nextBirthDate = converted.isoDate;
    }

    const latRaw = toEnglishDigits(draftLatitude.trim());
    const lngRaw = toEnglishDigits(draftLongitude.trim());
    const parsedLat = latRaw ? Number(latRaw) : undefined;
    const parsedLng = lngRaw ? Number(lngRaw) : undefined;

    if (
      (parsedLat !== undefined && (Number.isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90)) ||
      (parsedLng !== undefined && (Number.isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180))
    ) {
      setProfileFieldErrors({
        ...(parsedLat !== undefined && (Number.isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90)
          ? { latitude: 'عرض جغرافیایی باید بین ۹۰- تا ۹۰ باشد.' }
          : {}),
        ...(parsedLng !== undefined && (Number.isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180)
          ? { longitude: 'طول جغرافیایی باید بین ۱۸۰- تا ۱۸۰ باشد.' }
          : {}),
      });
      showToast('مختصات عرض و طول جغرافیایی نامعتبر است.', { variant: 'warning' });
      return;
    }

    const provinceObj = (provincesQuery.data ?? []).find((p) => p.id === selectedProvinceId);
    const cityObj = (citiesQuery.data ?? []).find((c) => c.id === selectedCityId);
    const districtObj = (districtsQuery.data ?? []).find((d) => d.id === selectedDistrictId);

    const provinceName = provinceObj?.name || profileExtras.provinceName;
    const cityName = cityObj?.name || profileExtras.cityName;
    const districtName = districtObj?.name || profileExtras.districtName;

    updateProfileExtras({
      bio: draftBio.trim() || undefined,
      provinceId: selectedProvinceId || undefined,
      provinceName: selectedProvinceId ? provinceName : undefined,
      cityId: selectedCityId || undefined,
      cityName: selectedCityId ? cityName : undefined,
      districtId: selectedDistrictId || undefined,
      districtName: selectedDistrictId ? districtName : undefined,
      latitude: parsedLat,
      longitude: parsedLng,
    });

    if (storedUser) {
      setUser({
        ...storedUser,
        displayName: cleanName,
        birthDate: nextBirthDate,
      });
    }

    if (selectedCityId && cityName) {
      setActiveCity(selectedCityId, cityName);
    }

    setIsEditingProfile(false);
    showToast('اطلاعات پروفایل و موقعیت مکانی با موفقیت ذخیره شد.', { variant: 'success' });
  }, [
    citiesQuery.data,
    districtsQuery.data,
    draftBio,
    draftBirthDay,
    draftBirthMonth,
    draftBirthYear,
    draftDisplayName,
    draftLatitude,
    draftLongitude,
    profileExtras.cityName,
    profileExtras.districtName,
    profileExtras.provinceName,
    provincesQuery.data,
    selectedCityId,
    selectedDistrictId,
    selectedProvinceId,
    setActiveCity,
    setUser,
    showToast,
    storedUser,
    updateProfileExtras,
  ]);

  const logoutMutation = useLogoutMutation();
  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // onSettled clears session even if backend returns 401
    } finally {
      resetWorkspace();
      showToast('با موفقیت از حساب کاربری خارج شدید.', { variant: 'info' });
      router.replace(ROUTES.LOGIN);
    }
  }, [logoutMutation, resetWorkspace, router, showToast]);

  const resolvedAvatarUrl = avatarLoadFailed
    ? PRESET_AVATARS[0].url
    : avatarPreviewUrl ||
    primaryAvatarQuery.data?.url ||
    (isOwnProfile ? profileExtras.avatarUrl : undefined) ||
    PRESET_AVATARS[0].url;

  const rawMinorSafety = minorSafetyQuery.data ?? null;
  const hasActiveMinorSafety = Boolean(
    rawMinorSafety &&
      rawMinorSafety.relationshipId &&
      (rawMinorSafety.requireGuardianBookingApproval ||
        rawMinorSafety.restrictToFamilyApprovedVenues ||
        rawMinorSafety.realTimeSmsAlertsEnabled ||
        (rawMinorSafety.weeklySpendingCapIrr ?? 0) > 0 ||
        (rawMinorSafety.weeklyPlayTimeMinutesLimit ?? 0) > 0),
  );

  return {
    isOwnProfile,
    user: isOwnProfile ? storedUser : null,
    profileExtras: isOwnProfile ? profileExtras : {},
    passport,
    avatarUrl: resolvedAvatarUrl,
    isUploadingAvatar: avatarUpload.isUploading,
    handleAvatarFileChange,
    handleSelectPresetAvatar,
    handleAvatarError,
    games: isOwnProfile ? (myGamesQuery.data ?? []) : (publicGamesQuery.data ?? []),
    titles: titlesQuery.data ?? [],
    wallet: walletQuery.data ?? null,
    loyalty: loyaltyQuery.data ?? null,
    collectionItems: collectionQuery.data?.content ?? [],
    recentPosts: userPostsQuery.data?.content ?? [],
    minorSafetyLimits: hasActiveMinorSafety ? rawMinorSafety : null,
    activeTab,
    setActiveTab,
    isEditingProfile,
    openProfileEditor,
    closeProfileEditor: () => setIsEditingProfile(false),
    draftDisplayName,
    setDraftDisplayName,
    draftBio,
    setDraftBio,
    draftBirthYear,
    setDraftBirthYear,
    draftBirthMonth,
    setDraftBirthMonth,
    draftBirthDay,
    setDraftBirthDay,
    provinces: provincesQuery.data ?? [],
    cities: citiesQuery.data ?? [],
    districts: districtsQuery.data ?? [],
    isLoadingProvinces: provincesQuery.isLoading,
    isLoadingCities: citiesQuery.isLoading,
    isLoadingDistricts: districtsQuery.isLoading,
    selectedProvinceId,
    selectedCityId,
    selectedDistrictId,
    handleProvinceChange,
    handleCityChange,
    setSelectedDistrictId,
    draftLatitude,
    setDraftLatitude,
    draftLongitude,
    setDraftLongitude,
    isLocating: geolocation.isLocating,
    locationError: geolocation.error,
    handleDetectLocation,
    handleSaveProfile,
    profileFieldErrors,
    isLoggingOut: logoutMutation.isPending,
    handleLogout,
    isLoading:
      (isOwnProfile ? myPassportQuery.isLoading : publicPassportQuery.isLoading) &&
      !options?.initialPassport,
  };
}

