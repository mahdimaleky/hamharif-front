'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { ROUTES } from '@/constants';
import { useRevengeChallengeMutation } from '@/hooks/queries/usePlayerMatchQueries';
import { useCountdown } from '@/hooks/shared/useCountdown';
import type { MatchResponse } from '@/types';

/**
 * X09 — فرصت دوئل انتقام ۳۰ دقیقه‌ای
 */
export function useRevengeDuelModal(match: MatchResponse | null) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const countdown = useCountdown(match?.revengeWindowExpiresAt ?? null);
  const revengeMutation = useRevengeChallengeMutation();

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const handleRequestRevenge = useCallback(async () => {
    if (!match) return;
    // Schedule 2 hours from now as default ISO-8601 window for immediate revenge challenge
    const start = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const created = await revengeMutation.mutateAsync({
      id: match.id,
      payload: {
        scheduledStartTime: start.toISOString(),
        scheduledEndTime: end.toISOString(),
      },
    });
    setIsOpen(false);
    router.push(`${ROUTES.COMPETE}/matches/${created.id}`);
  }, [match, revengeMutation, router]);

  return {
    isOpen,
    openModal,
    closeModal,
    secondsLeft: countdown.secondsLeft,
    isWindowActive: Boolean(match?.revengeWindowExpiresAt) && !countdown.isExpired,
    isSubmitting: revengeMutation.isPending,
    handleRequestRevenge,
  };
}

