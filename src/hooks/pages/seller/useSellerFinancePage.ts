'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useMerchantLedgerQuery } from '@/hooks/queries/useEventStoreQueries';
import { toEnglishDigits } from '@/lib/utils';
import { storeService } from '@/services';

export function useSellerFinancePage() {
  const queryClient = useQueryClient();

  const ledgerQuery = useMerchantLedgerQuery();
  const contractQuery = useQuery({
    queryKey: ['stores', 'me', 'contract'],
    queryFn: () => storeService.getMyStoreContract(),
    retry: false,
  });

  // Payout Request (IRR)
  const [payoutToman, setPayoutToman] = useState('100000');

  // New Contract Version Form (S05)
  const [commissionRate, setCommissionRate] = useState('8');
  const [holdingPeriodHours, setHoldingPeriodHours] = useState('48');
  const [shebaNumber, setShebaNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [accountOwnerName, setAccountOwnerName] = useState('');
  const [bankName, setBankName] = useState('');
  const [notes, setNotes] = useState('');

  const payoutMutation = useDomainMutation({
    mutationFn: (amountIrr: number) => storeService.requestMerchantPayout(amountIrr),
    successMessage: 'درخواست تسویه فروشگاه ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['stores', 'me', 'ledger'] });
    },
  });

  const contractMutation = useDomainMutation({
    mutationFn: () =>
      storeService.submitStoreContractVersion({
        commissionRate: Number(toEnglishDigits(commissionRate)) || 8,
        holdingPeriodHours: Number(toEnglishDigits(holdingPeriodHours)) || 48,
        shebaNumber: toEnglishDigits(shebaNumber).trim().toUpperCase(),
        cardNumber: cardNumber.trim() ? toEnglishDigits(cardNumber).trim() : undefined,
        accountOwnerName: accountOwnerName.trim(),
        bankName: bankName.trim(),
        notes: notes.trim() || undefined,
      }),
    successMessage: 'نسخه جدید قرارداد تجاری فروشگاه ثبت شد و در انتظار تایید ادمین است.',
    onSuccess: () => {
      setNotes('');
      void queryClient.invalidateQueries({ queryKey: ['stores', 'me', 'contract'] });
    },
  });

  const payoutIrrPreview = useMemo(() => {
    const val = Number(toEnglishDigits(payoutToman));
    return Number.isFinite(val) && val > 0 ? Math.round(val * 10) : 0;
  }, [payoutToman]);

  const handleRequestPayout = useCallback(async () => {
    if (payoutIrrPreview < 10000) return;
    await payoutMutation.mutateAsync(payoutIrrPreview);
  }, [payoutIrrPreview, payoutMutation]);

  const handleSubmitContract = useCallback(async () => {
    if (!shebaNumber.trim() || !accountOwnerName.trim() || !bankName.trim()) return;
    await contractMutation.mutateAsync();
  }, [accountOwnerName, bankName, contractMutation, shebaNumber]);

  return {
    ledger: ledgerQuery.data ?? null,
    contract: contractQuery.data ?? null,
    isLoading: ledgerQuery.isLoading,
    payoutToman,
    setPayoutToman,
    payoutIrrPreview,
    payoutPending: payoutMutation.isPending,
    handleRequestPayout,
    commissionRate,
    setCommissionRate,
    holdingPeriodHours,
    setHoldingPeriodHours,
    shebaNumber,
    setShebaNumber,
    cardNumber,
    setCardNumber,
    accountOwnerName,
    setAccountOwnerName,
    bankName,
    setBankName,
    notes,
    setNotes,
    contractPending: contractMutation.isPending,
    handleSubmitContract,
  };
}

