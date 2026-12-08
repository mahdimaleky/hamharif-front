'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useBookingAvailableSlotsQuery,
  useBookingDetailQuery,
  useCancelBookingMutation,
  useMyBookingsQuery,
  useRescheduleBookingMutation,
} from '@/hooks/queries/useVenueBookingQueries';
import { usePagination } from '@/hooks/shared/usePagination';
import { formatJalali } from '@/lib/utils';
import type { BookingResponse, CancelBookingResponse } from '@/types';

/**
 * X12 — لغو و بازپرداخت رزرو
 */
export function useCancelBookingModal(booking: BookingResponse | null) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [cancelReceipt, setCancelReceipt] = useState<CancelBookingResponse | null>(null);

  const cancelMutation = useCancelBookingMutation();

  const openModal = useCallback(() => {
    setCancelReceipt(null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsOpen(false), []);

  const confirmCancel = useCallback(async () => {
    if (!booking) return;
    const res = await cancelMutation.mutateAsync({
      bookingId: booking.id,
      payload: { reason: reason.trim() || undefined },
    });
    setCancelReceipt(res);
  }, [booking, cancelMutation, reason]);

  return {
    isOpen,
    openModal,
    closeModal,
    reason,
    setReason,
    cancelReceipt,
    isCancelling: cancelMutation.isPending,
    confirmCancel,
  };
}

/**
 * X17 — تغییر زمان رزرو
 */
export function useRescheduleBookingModal(booking: BookingResponse | null) {
  const [isOpen, setIsOpen] = useState(false);
  const dateOptions = useMemo(() => {
    const items: Array<{ isoDate: string; labelFa: string }> = [];
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(now.getTime() + i * 86_400_000);
      const isoDate = d.toISOString().slice(0, 10);
      items.push({ isoDate, labelFa: formatJalali(isoDate, 'EEEE dd MMMM') });
    }
    return items;
  }, []);

  const [selectedDateIso, setSelectedDateIso] = useState(dateOptions[0]!.isoDate);
  const [selectedSlotStart, setSelectedSlotStart] = useState('');

  const slotsQuery = useBookingAvailableSlotsQuery(
    booking?.venueId,
    booking?.resourceId,
    isOpen ? selectedDateIso : undefined,
  );
  const rescheduleMutation = useRescheduleBookingMutation();

  const availableSlots = useMemo(
    () => (slotsQuery.data ?? []).filter((s) => s.isAvailable),
    [slotsQuery.data],
  );

  const selectedSlot = useMemo(
    () => availableSlots.find((s) => s.slotStart === selectedSlotStart) ?? availableSlots[0] ?? null,
    [availableSlots, selectedSlotStart],
  );

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const confirmReschedule = useCallback(async () => {
    if (!booking || !selectedSlot) return;
    await rescheduleMutation.mutateAsync({
      bookingId: booking.id,
      payload: {
        newSlotStart: selectedSlot.slotStart,
        newSlotEnd: selectedSlot.slotEnd,
      },
    });
    setIsOpen(false);
  }, [booking, rescheduleMutation, selectedSlot]);

  return {
    isOpen,
    openModal,
    closeModal,
    dateOptions,
    selectedDateIso,
    setSelectedDateIso,
    availableSlots,
    isLoadingSlots: slotsQuery.isLoading,
    selectedSlot,
    setSelectedSlotStart,
    isRescheduling: rescheduleMutation.isPending,
    confirmReschedule,
  };
}

/**
 * M10 — بلیت رزرو و QR
 */
export function useBookingTicketPage(bookingId: string) {
  const bookingQuery = useBookingDetailQuery(bookingId);
  const booking = bookingQuery.data ?? null;

  const cancelModal = useCancelBookingModal(booking);
  const rescheduleModal = useRescheduleBookingModal(booking);

  const directionsUrl = useMemo(() => {
    if (!booking?.venueName) return null;
    return `https://maps.google.com/?q=${encodeURIComponent(booking.venueName)}`;
  }, [booking?.venueName]);

  return {
    booking,
    isLoading: bookingQuery.isLoading,
    directionsUrl,
    cancelModal,
    rescheduleModal,
  };
}

/**
 * X19 — سوابق رزرو (آینده / تاریخچه)
 */
export function useBookingsListPage() {
  const [tab, setTab] = useState<'UPCOMING' | 'HISTORY'>('UPCOMING');
  const pagination = usePagination(0, 12);

  const bookingsQuery = useMyBookingsQuery({
    page: pagination.page,
    size: pagination.size,
  });

  const filteredBookings = useMemo(() => {
    const items = bookingsQuery.data?.content ?? [];
    if (tab === 'UPCOMING') {
      return items.filter(
        (b) => b.status === 'HELD' || b.status === 'CONFIRMED' || b.status === 'CHECKED_IN',
      );
    }
    return items.filter(
      (b) =>
        b.status === 'COMPLETED' ||
        b.status === 'CANCELLED_BY_USER' ||
        b.status === 'FORCE_MAJEURE_CANCELLED' ||
        b.status === 'NO_SHOW' ||
        b.status === 'EXPIRED',
    );
  }, [bookingsQuery.data?.content, tab]);

  return {
    tab,
    setTab,
    bookings: filteredBookings,
    isLoading: bookingsQuery.isLoading,
    pageNumber: bookingsQuery.data?.pageNumber ?? 0,
    totalPages: bookingsQuery.data?.totalPages ?? 1,
    isFirst: bookingsQuery.data?.isFirst ?? true,
    hasNext: bookingsQuery.data?.hasNext ?? false,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
  };
}

