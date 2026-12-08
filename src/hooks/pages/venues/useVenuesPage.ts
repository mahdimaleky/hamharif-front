'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useDistrictsQuery,
  useProvincesQuery,
} from '@/hooks/queries/useAuthQueries';
import {
  useGamesQuery,
  useVenuesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { useGeolocation } from '@/hooks/shared/useGeolocation';
import { usePagination } from '@/hooks/shared/usePagination';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { useToast } from '@/providers/ToastProvider';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { EquipmentTypeEnum, PagedResponse, VenueSummaryResponse } from '@/types';

export type DiscoveryScope = 'VENUES' | 'SHOP' | 'PLAYERS';
export type DiscoveryViewMode = 'LIST' | 'MAP';

export function useVenuesPage(initialVenues?: PagedResponse<VenueSummaryResponse>) {
  const router = useRouter();
  const { showToast } = useToast();
  const workspace = useWorkspace();
  const profileExtras = useAuthSessionStore((s) => s.profileExtras);
  const pagination = usePagination(0, 12);

  const initialCoords =
    profileExtras.latitude !== undefined && profileExtras.longitude !== undefined
      ? { latitude: profileExtras.latitude, longitude: profileExtras.longitude }
      : null;

  const geolocation = useGeolocation(initialCoords);

  const [scope, setScope] = useState<DiscoveryScope>('VENUES');
  const [viewMode, setViewMode] = useState<DiscoveryViewMode>('LIST');
  const [search, setSearch] = useState('');
  const [selectedGameId, setSelectedGameId] = useState('');
  const [selectedDistrictId, setSelectedDistrictId] = useState('');
  const [selectedEquipmentType, setSelectedEquipmentType] = useState<EquipmentTypeEnum | ''>('');
  const [closeToMetro, setCloseToMetro] = useState(false);
  const [isFamilyApproved, setIsFamilyApproved] = useState(false);
  const [happyHourActive, setHappyHourActive] = useState(false);
  const [nearMeEnabled, setNearMeEnabled] = useState(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(10);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const gamesQuery = useGamesQuery();
  const provincesQuery = useProvincesQuery();
  const districtsQuery = useDistrictsQuery(workspace.activeCityId ?? undefined);

  const activeCoords = geolocation.coords;
  const shouldSendGeo = nearMeEnabled && Boolean(activeCoords);

  const venuesQuery = useVenuesQuery({
    cityId: shouldSendGeo ? undefined : (workspace.activeCityId ?? undefined),
    districtId: selectedDistrictId || undefined,
    gameId: selectedGameId || undefined,
    equipmentType: selectedEquipmentType || undefined,
    closeToMetro: closeToMetro || undefined,
    isFamilyApproved: isFamilyApproved || undefined,
    happyHourActive: happyHourActive || undefined,
    search: search.trim() || undefined,
    latitude: shouldSendGeo ? activeCoords?.latitude : undefined,
    longitude: shouldSendGeo ? activeCoords?.longitude : undefined,
    maxDistanceKm: shouldSendGeo ? maxDistanceKm : undefined,
    page: pagination.page,
    size: pagination.size,
  });

  const handleToggleNearMe = useCallback(async () => {
    if (nearMeEnabled) {
      setNearMeEnabled(false);
      pagination.resetPage();
      return;
    }

    if (geolocation.coords) {
      setNearMeEnabled(true);
      pagination.resetPage();
      return;
    }

    const detected = await geolocation.requestLocation();
    if (detected) {
      setNearMeEnabled(true);
      pagination.resetPage();
      showToast('مجموعه‌های اطراف موقعیت مکانی شما فیلتر شدند.', { variant: 'success' });
    } else if (geolocation.error) {
      showToast(geolocation.error, { variant: 'warning' });
    }
  }, [geolocation, nearMeEnabled, pagination, showToast]);

  const handleRequestLocation = useCallback(async () => {
    const detected = await geolocation.requestLocation();
    if (detected) {
      showToast('موقعیت مکانی شما روی نقشه بروزرسانی شد.', { variant: 'success' });
    } else if (geolocation.error) {
      showToast(geolocation.error, { variant: 'warning' });
    }
  }, [geolocation, showToast]);

  const handleScopeChange = useCallback(
    (nextScope: DiscoveryScope) => {
      setScope(nextScope);
      if (nextScope === 'SHOP') {
        router.push(ROUTES.SHOP);
      } else if (nextScope === 'PLAYERS') {
        router.push(ROUTES.COMPETE);
      }
    },
    [router],
  );

  const clearFilters = useCallback(() => {
    setSearch('');
    setSelectedGameId('');
    setSelectedDistrictId('');
    setSelectedEquipmentType('');
    setCloseToMetro(false);
    setIsFamilyApproved(false);
    setHappyHourActive(false);
    setNearMeEnabled(false);
    pagination.resetPage();
  }, [pagination]);

  const data = venuesQuery.data ?? initialVenues;

  return {
    scope,
    handleScopeChange,
    viewMode,
    setViewMode,
    search,
    setSearch,
    selectedGameId,
    setSelectedGameId,
    selectedDistrictId,
    setSelectedDistrictId,
    selectedEquipmentType,
    setSelectedEquipmentType,
    closeToMetro,
    setCloseToMetro,
    isFamilyApproved,
    setIsFamilyApproved,
    happyHourActive,
    setHappyHourActive,
    nearMeEnabled,
    maxDistanceKm,
    setMaxDistanceKm,
    handleToggleNearMe,
    handleRequestLocation,
    userLocation: geolocation.coords,
    locationPermission: geolocation.permissionState,
    locationError: geolocation.error,
    isLocating: geolocation.isLocating,
    showMoreFilters,
    setShowMoreFilters,
    clearFilters,
    activeCityName: workspace.activeCityName,
    isPlayerRole: workspace.activeRole === 'PLAYER',
    games: gamesQuery.data ?? [],
    provinces: provincesQuery.data ?? [],
    districts: districtsQuery.data ?? [],
    venues: data?.content ?? [],
    totalPages: data?.totalPages ?? 1,
    pageNumber: data?.pageNumber ?? 0,
    hasNext: data?.hasNext ?? false,
    isFirst: data?.isFirst ?? true,
    isLoading: venuesQuery.isLoading && !initialVenues,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
  };
}
