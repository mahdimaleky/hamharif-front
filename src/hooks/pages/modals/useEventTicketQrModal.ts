'use client';

import { useEventTicketPassQuery } from '@/hooks/queries/useEventStoreQueries';

/**
 * X20 — کنترلر مودال بلیت تماشاگران با QR پویا
 */
export function useEventTicketQrModal(ticketId: string | null, onClose: () => void) {
  const passQuery = useEventTicketPassQuery(ticketId ?? undefined);

  return {
    isOpen: Boolean(ticketId),
    pass: passQuery.data ?? null,
    isLoading: passQuery.isLoading,
    isError: passQuery.isError,
    closeModal: onClose,
  };
}

