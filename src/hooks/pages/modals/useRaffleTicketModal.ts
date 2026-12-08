'use client';

import { useCallback, useState } from 'react';

import { useBuyRaffleTicketMutation } from '@/hooks/queries/useBillingLoyaltyQueries';
import type { LoyaltyRaffleResponse, LoyaltyRaffleTicketResponse } from '@/types';

/**
 * X21 — مودال خرید بلیت گردونه و قرعه‌کشی
 */
export function useRaffleTicketModal(
  raffle: LoyaltyRaffleResponse | null,
  loyaltyBalance: number,
  onClose: () => void,
) {
  const [issuedTicket, setIssuedTicket] = useState<LoyaltyRaffleTicketResponse | null>(null);
  const buyMutation = useBuyRaffleTicketMutation();

  const canAfford = raffle ? loyaltyBalance >= raffle.ticketPointsCost : false;

  const handleBuyTicket = useCallback(async () => {
    if (!raffle) return;
    const ticket = await buyMutation.mutateAsync(raffle.id);
    setIssuedTicket(ticket);
  }, [buyMutation, raffle]);

  const handleClose = useCallback(() => {
    setIssuedTicket(null);
    onClose();
  }, [onClose]);

  return {
    isOpen: Boolean(raffle),
    raffle,
    loyaltyBalance,
    canAfford,
    issuedTicket,
    isPending: buyMutation.isPending,
    handleBuyTicket,
    closeModal: handleClose,
  };
}

