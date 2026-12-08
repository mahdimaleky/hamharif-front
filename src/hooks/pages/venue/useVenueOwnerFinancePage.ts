'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import {
  useCreateSettlementMutation,
  useVenueLedgerQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useMyVenuesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { toEnglishDigits } from '@/lib/utils';
import { billingService, venueService } from '@/services';

export function useVenueOwnerFinancePage() {
  const queryClient = useQueryClient();
  const { activeVenueId, switchVenue, availableRoles } = useWorkspace();
  const canManageVenues = availableRoles.includes('VENUE_OWNER');
  const myVenuesQuery = useMyVenuesQuery({ page: 0, size: 20 }, canManageVenues);
  const myVenues = useMemo(() => myVenuesQuery.data?.content ?? [], [myVenuesQuery.data]);

  const effectiveVenueId = useMemo(() => {
    if (activeVenueId && myVenues.some((v) => v.id === activeVenueId)) {
      return activeVenueId;
    }
    return myVenues[0]?.id ?? activeVenueId ?? '';
  }, [activeVenueId, myVenues]);

  // Settlement Form (Toman input -> converted to IRR min 100,000 IRR)
  const [settlementAmountToman, setSettlementAmountToman] = useState('100000');
  const [settlementNotes, setSettlementNotes] = useState('');

  // Bank Details / Contract Form
  const [shebaNumber, setShebaNumber] = useState('');
  const [accountOwnerName, setAccountOwnerName] = useState('');
  const [bankName, setBankName] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const ledgerQuery = useVenueLedgerQuery(effectiveVenueId || undefined);
  const entriesQuery = useQuery({
    queryKey: ['operator', 'billing', 'ledger-entries', effectiveVenueId],
    queryFn: () => billingService.getVenueLedgerEntries(effectiveVenueId, { page: 0, size: 15 }),
    enabled: Boolean(effectiveVenueId),
  });
  const settlementsQuery = useQuery({
    queryKey: ['operator', 'billing', 'settlements', effectiveVenueId],
    queryFn: () => billingService.getMyVenueSettlements(effectiveVenueId, { page: 0, size: 15 }),
    enabled: Boolean(effectiveVenueId),
  });
  const contractQuery = useQuery({
    queryKey: ['venues', effectiveVenueId, 'contract'],
    queryFn: () => venueService.getVenueContract(effectiveVenueId),
    enabled: Boolean(effectiveVenueId),
    retry: false,
  });

  const contractVersionsQuery = useQuery({
    queryKey: ['venues', effectiveVenueId, 'contract-versions', contractQuery.data?.id ?? ''],
    queryFn: () => venueService.getContractVersions(contractQuery.data!.id),
    enabled: Boolean(contractQuery.data?.id),
    retry: false,
  });

  const createSettlementMutation = useCreateSettlementMutation();
  const updateBankMutation = useDomainMutation({
    mutationFn: () =>
      venueService.updateContractBankDetails(effectiveVenueId, {
        shebaNumber: toEnglishDigits(shebaNumber).trim().toUpperCase(),
        accountOwnerName: accountOwnerName.trim(),
        bankName: bankName.trim() || undefined,
        cardNumber: cardNumber.trim() ? toEnglishDigits(cardNumber).trim() : undefined,
      }),
    successMessage: 'مشخصات بانکی و شبا قرارداد شعبه به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['venues', effectiveVenueId, 'contract'] });
    },
  });

  const settlementIrrPreview = useMemo(() => {
    const val = Number(toEnglishDigits(settlementAmountToman));
    return Number.isFinite(val) && val > 0 ? Math.round(val * 10) : 0;
  }, [settlementAmountToman]);

  const handleRequestSettlement = useCallback(async () => {
    if (!effectiveVenueId || settlementIrrPreview < 100000) return;
    await createSettlementMutation.mutateAsync({
      venueId: effectiveVenueId,
      amountIrr: settlementIrrPreview,
      notes: settlementNotes.trim() || undefined,
    });
    setSettlementNotes('');
  }, [createSettlementMutation, effectiveVenueId, settlementIrrPreview, settlementNotes]);

  const handleUpdateBankDetails = useCallback(async () => {
    if (!effectiveVenueId || !shebaNumber.trim() || !accountOwnerName.trim()) return;
    await updateBankMutation.mutateAsync();
  }, [accountOwnerName, effectiveVenueId, shebaNumber, updateBankMutation]);

  return {
    myVenues,
    effectiveVenueId,
    switchVenue,
    ledger: ledgerQuery.data ?? null,
    entries: entriesQuery.data?.content ?? [],
    settlements: settlementsQuery.data?.content ?? [],
    contract: contractQuery.data ?? null,
    contractVersions: contractVersionsQuery.data ?? [],
    isLoading: ledgerQuery.isLoading || settlementsQuery.isLoading,
    settlementAmountToman,
    setSettlementAmountToman,
    settlementIrrPreview,
    settlementNotes,
    setSettlementNotes,
    settlementPending: createSettlementMutation.isPending,
    handleRequestSettlement,
    shebaNumber,
    setShebaNumber,
    accountOwnerName,
    setAccountOwnerName,
    bankName,
    setBankName,
    cardNumber,
    setCardNumber,
    bankPending: updateBankMutation.isPending,
    handleUpdateBankDetails,
  };
}

