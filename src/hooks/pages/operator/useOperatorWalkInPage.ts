'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useOperatorFloorGridQuery,
  useOperatorWalkInMutation,
} from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { toEnglishDigits } from '@/lib/utils';
import type { PaymentMethodEnum, WalkInResponse } from '@/types';

export function useOperatorWalkInPage() {
  const { activeVenueId, activeVenue, managedVenues } = useWorkspace();

  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [quantity, setQuantity] = useState(1);
  const [playerCount, setPlayerCount] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [assignedUnitNumber, setAssignedUnitNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodEnum>('POS');
  const [notes, setNotes] = useState('');
  const [receipt, setReceipt] = useState<WalkInResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const floorGridQuery = useOperatorFloorGridQuery(activeVenueId || undefined);
  const walkInMutation = useOperatorWalkInMutation();

  const resources = useMemo(
    () => (floorGridQuery.data?.resources ?? []).filter((r) => r.status === 'ACTIVE'),
    [floorGridQuery.data],
  );

  const effectiveResourceId = useMemo(() => {
    if (selectedResourceId && resources.some((r) => r.id === selectedResourceId)) {
      return selectedResourceId;
    }
    return resources[0]?.id ?? '';
  }, [resources, selectedResourceId]);

  const selectedResource = useMemo(
    () => resources.find((r) => r.id === effectiveResourceId) ?? null,
    [effectiveResourceId, resources],
  );

  const estimatedAmountIrr = useMemo(() => {
    if (!selectedResource) return 0;
    return Math.round((selectedResource.baseHourlyRateIrr * durationMinutes * quantity) / 60);
  }, [durationMinutes, quantity, selectedResource]);

  const handleSubmitWalkIn = useCallback(async () => {
    if (!activeVenueId || !effectiveResourceId) {
      setValidationError('شعبه یا ایستگاه فعالی برای پذیرش انتخاب نشده است.');
      return;
    }
    setValidationError(null);

    const created = await walkInMutation.mutateAsync({
      venueId: activeVenueId,
      resourceId: effectiveResourceId,
      paymentMethod,
      durationMinutes,
      quantity,
      playerCount,
      guestName: guestName.trim() || undefined,
      guestMobile: guestMobile.trim() ? toEnglishDigits(guestMobile.trim()) : undefined,
      assignedUnitNumber: assignedUnitNumber.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    setReceipt(created);
    setGuestName('');
    setGuestMobile('');
    setAssignedUnitNumber('');
    setNotes('');
  }, [
    activeVenueId,
    assignedUnitNumber,
    durationMinutes,
    effectiveResourceId,
    guestMobile,
    guestName,
    notes,
    paymentMethod,
    playerCount,
    quantity,
    walkInMutation,
  ]);

  return {
    activeVenueId,
    activeVenue,
    managedVenues,
    resources,
    effectiveResourceId,
    setSelectedResourceId,
    selectedResource,
    durationMinutes,
    setDurationMinutes,
    quantity,
    setQuantity,
    playerCount,
    setPlayerCount,
    guestName,
    setGuestName,
    guestMobile,
    setGuestMobile,
    assignedUnitNumber,
    setAssignedUnitNumber,
    paymentMethod,
    setPaymentMethod,
    notes,
    setNotes,
    estimatedAmountIrr,
    receipt,
    clearReceipt: () => setReceipt(null),
    validationError,
    isLoading: floorGridQuery.isLoading,
    isSubmitting: walkInMutation.isPending,
    handleSubmitWalkIn,
  };
}

