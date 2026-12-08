'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useBookingAvailableSlotsQuery,
  useHoldBookingMutation,
  useRecommendedSlotsQuery,
  useVenueByIdQuery,
  useVenueResourcesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { extractValidationErrors, formatJalali, resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { ApiClientError } from '@/services/api-client';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { BookingAvailableSlotResponse, EquipmentTypeEnum } from '@/types';

function getTodayAndUpcomingDates(days = 5): Array<{ isoDate: string; labelFa: string }> {
  const result: Array<{ isoDate: string; labelFa: string }> = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getTime() + i * 86_400_000);
    const isoDate = d.toISOString().slice(0, 10);
    const prefix = i === 0 ? 'امروز • ' : i === 1 ? 'فردا • ' : '';
    result.push({
      isoDate,
      labelFa: `${prefix}${formatJalali(isoDate, 'EEEE dd MMMM')}`,
    });
  }
  return result;
}

export function useVenueBookPage(venueId: string) {
  const router = useRouter();
  const { showToast } = useToast();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const dateOptions = useMemo(() => getTodayAndUpcomingDates(5), []);

  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentTypeEnum | ''>('');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(dateOptions[0]!.isoDate);
  const [selectedSlotStart, setSelectedSlotStart] = useState<string>('');
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [isOpenLobby, setIsOpenLobby] = useState<boolean>(false);
  const [openSlotsCount, setOpenSlotsCount] = useState<number>(2);
  const [slotTakenConflict, setSlotTakenConflict] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const venueQuery = useVenueByIdQuery(venueId);
  const resourcesQuery = useVenueResourcesQuery(venueId);
  const venue = venueQuery.data ?? null;

  const allResources = useMemo(
    () =>
      resourcesQuery.data && resourcesQuery.data.length > 0
        ? resourcesQuery.data
        : (venue?.resources ?? []),
    [resourcesQuery.data, venue?.resources],
  );

  const equipmentTypes = useMemo(() => {
    const set = new Set<EquipmentTypeEnum>();
    allResources.forEach((r) => set.add(r.equipmentType));
    return Array.from(set);
  }, [allResources]);

  const effectiveEquipment = selectedEquipment || equipmentTypes[0] || '';

  const filteredResources = useMemo(() => {
    if (!effectiveEquipment) return allResources;
    return allResources.filter((r) => r.equipmentType === effectiveEquipment);
  }, [allResources, effectiveEquipment]);

  const effectiveResource =
    filteredResources.find((r) => r.id === selectedResourceId) ?? filteredResources[0] ?? null;

  const slotsQuery = useBookingAvailableSlotsQuery(
    venue?.id,
    effectiveResource?.id,
    selectedDateIso,
  );

  const recommendedQuery = useRecommendedSlotsQuery({
    venueId: venue?.id,
    maxResults: 3,
  });

  const holdMutation = useHoldBookingMutation();

  const slots: BookingAvailableSlotResponse[] = useMemo(
    () => slotsQuery.data ?? [],
    [slotsQuery.data],
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => s.slotStart === selectedSlotStart) ?? slots.find((s) => s.isAvailable) ?? null,
    [selectedSlotStart, slots],
  );

  const incrementPlayers = useCallback(() => {
    const maxCap = effectiveResource?.maxCapacity ?? 12;
    setPlayerCount((p) => Math.min(maxCap, p + 1));
  }, [effectiveResource?.maxCapacity]);

  const decrementPlayers = useCallback(() => {
    const minCap = effectiveResource?.minCapacity ?? 1;
    setPlayerCount((p) => Math.max(minCap, p - 1));
  }, [effectiveResource?.minCapacity]);

  const handleHoldSlot = useCallback(async () => {
    if (!venue || !effectiveResource || !selectedSlot) {
      showToast('لطفاً یک سانس آزاد را انتخاب کنید.', { variant: 'warning' });
      return;
    }

    if (!accessToken) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.VENUE_BOOK(venueId))}`);
      return;
    }

    setSlotTakenConflict(false);
    setFieldErrors({});
    setFormError(null);
    try {
      const hold = await holdMutation.mutateAsync({
        venueId: venue.id,
        resourceId: effectiveResource.id,
        slotStart: selectedSlot.slotStart,
        slotEnd: selectedSlot.slotEnd,
        quantity: 1,
        playerCount,
        isOpenLobby,
        openSlotsCount: isOpenLobby ? openSlotsCount : undefined,
      });

      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`hh_hold_${hold.bookingId}`, JSON.stringify(hold));
      }

      router.push(ROUTES.CHECKOUT_DETAIL(hold.bookingId));
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 409 || err.errorCode === 'error.booking.slot_already_taken')) {
        setSlotTakenConflict(true);
        return;
      }
      const extracted = extractValidationErrors(err);
      if (Object.keys(extracted).length > 0) {
        setFieldErrors(extracted);
      }
      const message = resolveErrorMessage(err);
      setFormError(message);
      showToast(message, { variant: 'error' });
    }
  }, [
    accessToken,
    effectiveResource,
    holdMutation,
    isOpenLobby,
    openSlotsCount,
    playerCount,
    router,
    selectedSlot,
    showToast,
    venueId,
    venue,
  ]);

  const happyHourSuggestedSlot = useMemo(
    () => slots.find((s) => s.isAvailable && s.isHappyHour) ?? null,
    [slots],
  );

  return {
    venue,
    isLoadingVenue: venueQuery.isLoading,
    equipmentTypes,
    effectiveEquipment,
    setSelectedEquipment: (eq: EquipmentTypeEnum) => {
      setSelectedEquipment(eq);
      setSelectedResourceId('');
      setSelectedSlotStart('');
    },
    filteredResources,
    effectiveResource,
    setSelectedResourceId: (id: string) => {
      setSelectedResourceId(id);
      setSelectedSlotStart('');
    },
    dateOptions,
    selectedDateIso,
    setSelectedDateIso: (d: string) => {
      setSelectedDateIso(d);
      setSelectedSlotStart('');
    },
    slots,
    isLoadingSlots: slotsQuery.isLoading,
    selectedSlot,
    setSelectedSlotStart,
    happyHourSuggestedSlot,
    playerCount,
    incrementPlayers,
    decrementPlayers,
    isOpenLobby,
    setIsOpenLobby,
    openSlotsCount,
    setOpenSlotsCount,
    isHolding: holdMutation.isPending,
    handleHoldSlot,
    fieldErrors,
    formError,
    slotTakenConflict,
    setSlotTakenConflict,
    alternativeSlots: recommendedQuery.data ?? [],
  };
}

