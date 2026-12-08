'use client';

import { useCallback, useState } from 'react';

import { useMyReferralsQuery } from '@/hooks/queries/useAuthQueries';

/**
 * X23 — مودال کد و آمار دعوت دوستان
 */
export function useReferralInviteModal(isOpen: boolean, onClose: () => void) {
  const [copied, setCopied] = useState(false);
  const referralsQuery = useMyReferralsQuery({ page: 0, size: 10 });

  const stats = referralsQuery.data ?? null;

  const handleCopyCode = useCallback(async () => {
    const text = stats?.shareLink || stats?.referralCode;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [stats]);

  return {
    isOpen,
    stats,
    isLoading: referralsQuery.isLoading,
    copied,
    handleCopyCode,
    closeModal: onClose,
  };
}

