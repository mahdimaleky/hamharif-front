'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { authService, attachmentService, cmsService, configService, geoService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import type {
  AdPlacementEnum,
  ConfigCategoryEnum,
  GoogleAuthRequest,
  PageableParams,
  PasswordLoginRequest,
  RegisterPasswordRequest,
  SendOtpRequest,
  UpdateBusinessConfigRequest,
  VerifyOtpRequest,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= AUTH & REFERRALS =================
export function useAuthMeQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.AUTH_ME,
    queryFn: () => authService.getMe(),
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}

export function usePlayerAvatarQuery(userId?: string, enabled = true) {
  return useQuery({
    queryKey: ['attachments', 'PLAYER', userId ?? '', 'PLAYER_AVATAR'],
    queryFn: () => attachmentService.getPrimaryByEntity('PLAYER', userId!, 'PLAYER_AVATAR'),
    enabled: Boolean(enabled && userId),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useMyReferralsQuery(params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.REFERRALS_ME(params as Record<string, unknown>),
    queryFn: () => authService.getMyReferrals(params),
  });
}

export function useSendOtpMutation() {
  return useDomainMutation<void, unknown, SendOtpRequest>({
    mutationFn: (payload) => authService.sendOtp(payload),
    successMessage: 'کد تایید ۵ رقمی پیامک شد.',
  });
}

export function useVerifyOtpMutation() {
  const setSession = useAuthSessionStore((s) => s.setSession);
  return useDomainMutation({
    mutationFn: (payload: VerifyOtpRequest) => authService.verifyOtp(payload),
    onSuccess: (auth) => {
      setSession(auth);
    },
  });
}

export function usePasswordLoginMutation() {
  const setSession = useAuthSessionStore((s) => s.setSession);
  return useDomainMutation({
    mutationFn: (payload: PasswordLoginRequest) => authService.loginPassword(payload),
    onSuccess: (auth) => {
      setSession(auth);
    },
  });
}

export function useRegisterPasswordMutation() {
  const setSession = useAuthSessionStore((s) => s.setSession);
  return useDomainMutation({
    mutationFn: (payload: RegisterPasswordRequest) => authService.registerPassword(payload),
    onSuccess: (auth) => {
      setSession(auth);
    },
  });
}

export function useGoogleAuthMutation() {
  const setSession = useAuthSessionStore((s) => s.setSession);
  return useDomainMutation({
    mutationFn: (payload: GoogleAuthRequest) => authService.loginGoogle(payload),
    onSuccess: (auth) => {
      setSession(auth);
    },
  });
}

export function useLogoutMutation() {
  const clearSession = useAuthSessionStore((s) => s.clearSession);
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: () => authService.logout(),
    onMutate: async () => {
      await queryClient.cancelQueries();
    },
    onSettled: () => {
      clearSession();
      setTimeout(() => {
        queryClient.removeQueries();
      }, 300);
    },
  });
}

// ================= GEO =================
export function useProvincesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.PROVINCES,
    queryFn: () => geoService.getProvinces(),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useCitiesQuery(provinceId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.CITIES(provinceId ?? ''),
    queryFn: () => geoService.getCitiesByProvince(provinceId!),
    enabled: Boolean(provinceId),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useDistrictsQuery(cityId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.DISTRICTS(cityId ?? ''),
    queryFn: () => geoService.getDistrictsByCity(cityId!),
    enabled: Boolean(cityId),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useMetroStationsQuery(cityId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.METRO_STATIONS(cityId ?? ''),
    queryFn: () => geoService.getMetroStationsByCity(cityId!),
    enabled: Boolean(cityId),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

// ================= CONFIG & CMS =================
export function usePublicConfigsQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.PUBLIC_CONFIGS,
    queryFn: () => configService.getPublicConfigs(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useAdminConfigsQuery(category?: ConfigCategoryEnum) {
  return useQuery({
    queryKey: QUERY_KEYS.ADMIN_CONFIGS(category),
    queryFn: () => configService.getAdminConfigs(category),
  });
}

export function useUpdateAdminConfigMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ key, payload }: { key: string; payload: UpdateBusinessConfigRequest }) =>
      configService.updateAdminConfig(key, payload),
    successMessage: 'تنظیمات با موفقیت به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'configs'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PUBLIC_CONFIGS });
    },
  });
}

export function useLandingPageQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.CMS_LANDING,
    queryFn: () => cmsService.getLandingPage(),
  });
}

export function useAdsQuery(placement: AdPlacementEnum, cityId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.CMS_ADS(placement, cityId),
    queryFn: () => cmsService.getAds({ placement, cityId }),
  });
}

export function useAdminCampaignsQuery(params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.ADMIN_CAMPAIGNS(params as Record<string, unknown>),
    queryFn: () => cmsService.getAdminCampaigns(params),
  });
}

