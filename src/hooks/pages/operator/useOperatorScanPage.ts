'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useVerifyVoucherMutation } from '@/hooks/queries/useBillingLoyaltyQueries';
import { useValidateGateQrMutation } from '@/hooks/queries/useEventStoreQueries';
import { useOperatorCheckInMutation } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { resolveErrorMessage } from '@/lib/utils';
import type {
  CheckInResponse,
  GateScanResponse,
  LoyaltyVoucherResponse,
} from '@/types';

export type OperatorScanMode = 'BOOKING' | 'EVENT_GATE' | 'LOYALTY_VOUCHER';

export function useOperatorScanPage() {
  const { activeVenueId, activeVenue, managedVenues } = useWorkspace();

  const [mode, setMode] = useState<OperatorScanMode>('BOOKING');
  const [codeInput, setCodeInput] = useState('');
  const [assignedUnitNumber, setAssignedUnitNumber] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [bookingReceipt, setBookingReceipt] = useState<CheckInResponse | null>(null);
  const [eventReceipt, setEventReceipt] = useState<GateScanResponse | null>(null);
  const [voucherReceipt, setVoucherReceipt] = useState<LoyaltyVoucherResponse | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  const checkInMutation = useOperatorCheckInMutation();
  const validateGateMutation = useValidateGateQrMutation();
  const verifyVoucherMutation = useVerifyVoucherMutation();

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      scannerRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  const executeScan = useCallback(
    async (rawCode: string, targetMode: OperatorScanMode) => {
      const value = rawCode.trim();
      if (!value) return;

      setBookingReceipt(null);
      setEventReceipt(null);
      setVoucherReceipt(null);
      setScanError(null);

      try {
        if (targetMode === 'BOOKING') {
          const isBookingNumber = /^(HH|BK|WK)-/i.test(value) || value.length < 24;
          const result = await checkInMutation.mutateAsync({
            qrCodePayload: isBookingNumber ? undefined : value,
            bookingNumber: isBookingNumber ? value : undefined,
            assignedUnitNumber: assignedUnitNumber.trim() || undefined,
          });
          setBookingReceipt(result);
          return;
        }

        if (targetMode === 'EVENT_GATE') {
          if (!activeVenueId) return;
          const result = await validateGateMutation.mutateAsync({
            qrPayload: value,
            venueId: activeVenueId,
          });
          setEventReceipt(result);
          return;
        }

        const voucher = await verifyVoucherMutation.mutateAsync({
          voucherCode: value,
          venueId: activeVenueId || undefined,
        });
        setVoucherReceipt(voucher);
      } catch (err) {
        setScanError(resolveErrorMessage(err));
      }
    },
    [
      activeVenueId,
      assignedUnitNumber,
      checkInMutation,
      validateGateMutation,
      verifyVoucherMutation,
    ],
  );

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode('operator-qr-reader');
      scannerRef.current = instance;
      setIsCameraActive(true);
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          setCodeInput(decodedText);
          void stopCamera();
          void executeScan(decodedText, mode);
        },
        () => {
          // Ignore frame-by-frame decode misses
        },
      );
    } catch {
      setIsCameraActive(false);
      setCameraError(
        'دسترسی به دوربین مرورگر امکان‌پذیر نبود؛ می‌توانید کد QR یا شماره رزرو را به صورت دستی وارد کنید.',
      );
    }
  }, [executeScan, mode, stopCamera]);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        void scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  return {
    activeVenueId,
    activeVenue,
    managedVenues,
    mode,
    setMode: (next: OperatorScanMode) => {
      setMode(next);
      setBookingReceipt(null);
      setEventReceipt(null);
      setVoucherReceipt(null);
      setScanError(null);
    },
    codeInput,
    setCodeInput: (next: string) => {
      setCodeInput(next);
      setScanError(null);
    },
    assignedUnitNumber,
    setAssignedUnitNumber,
    isCameraActive,
    cameraError,
    startCamera,
    stopCamera,
    handleManualSubmit: () => void executeScan(codeInput, mode),
    isPending:
      checkInMutation.isPending ||
      validateGateMutation.isPending ||
      verifyVoucherMutation.isPending,
    bookingReceipt,
    eventReceipt,
    voucherReceipt,
    scanError,
  };
}

