'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useEventDetailQuery,
  useEventPeersQuery,
  useMyEventTicketsQuery,
  usePurchaseEventTicketsMutation,
  useSendPeerMeetupInviteMutation,
} from '@/hooks/queries/useEventStoreQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { SpectatorEventResponse } from '@/types';

export function useEventDetailPage(
  eventId: string,
  initialEvent?: SpectatorEventResponse | null,
) {
  const router = useRouter();
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));

  const [activeTab, setActiveTab] = useState<'overview' | 'peers' | 'tickets'>('overview');
  const [selectedTierId, setSelectedTierId] = useState<string>(() => initialEvent?.tiers[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [checkedInOnly, setCheckedInOnly] = useState(false);
  const [inviteTargetUserId, setInviteTargetUserId] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteLocation, setInviteLocation] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);

  const eventQuery = useEventDetailQuery(eventId);
  const event = eventQuery.data ?? initialEvent ?? null;

  const myTicketsQuery = useMyEventTicketsQuery({ page: 0, size: 20 }, isAuthenticated);
  const eventMyTickets = useMemo(
    () => (myTicketsQuery.data?.content ?? []).filter((t) => t.eventId === eventId),
    [eventId, myTicketsQuery.data],
  );

  const peersQuery = useEventPeersQuery(
    eventId,
    { checkedInOnly, limit: 30 },
    isAuthenticated && activeTab === 'peers',
  );

  const purchaseMutation = usePurchaseEventTicketsMutation(eventId);
  const inviteMutation = useSendPeerMeetupInviteMutation(eventId);

  const effectiveTierId = useMemo(() => {
    if (selectedTierId && event?.tiers.some((t) => t.id === selectedTierId)) {
      return selectedTierId;
    }
    return event?.tiers.find((t) => t.isActive && t.remainingCapacity > 0)?.id ?? event?.tiers[0]?.id ?? '';
  }, [event, selectedTierId]);

  const selectedTier = useMemo(
    () => event?.tiers.find((t) => t.id === effectiveTierId) ?? null,
    [effectiveTierId, event],
  );

  const totalPayableIrr = useMemo(
    () => (selectedTier ? selectedTier.priceIrr * quantity : 0),
    [quantity, selectedTier],
  );

  const handlePurchase = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    if (!effectiveTierId) return;
    const issued = await purchaseMutation.mutateAsync({
      tierId: effectiveTierId,
      quantity,
    });
    if (issued && issued[0]) {
      setActiveTicketId(issued[0].ticketId);
      setActiveTab('tickets');
    }
  }, [effectiveTierId, isAuthenticated, purchaseMutation, quantity, router]);

  const handleSendInvite = useCallback(async () => {
    if (!inviteTargetUserId) return;
    await inviteMutation.mutateAsync({
      targetUserId: inviteTargetUserId,
      message: inviteMessage.trim() || undefined,
      suggestedLocation: inviteLocation.trim() || undefined,
    });
    setInviteTargetUserId(null);
    setInviteMessage('');
    setInviteLocation('');
  }, [inviteLocation, inviteMessage, inviteMutation, inviteTargetUserId]);

  return {
    event,
    isLoading: eventQuery.isLoading && !initialEvent,
    isAuthenticated,
    activeTab,
    setActiveTab,
    effectiveTierId,
    setSelectedTierId,
    selectedTier,
    quantity,
    setQuantity,
    totalPayableIrr,
    purchasePending: purchaseMutation.isPending,
    handlePurchase,
    eventMyTickets,
    peers: peersQuery.data ?? [],
    peersLoading: peersQuery.isLoading,
    checkedInOnly,
    setCheckedInOnly,
    inviteTargetUserId,
    setInviteTargetUserId,
    inviteMessage,
    setInviteMessage,
    inviteLocation,
    setInviteLocation,
    invitePending: inviteMutation.isPending,
    handleSendInvite,
    activeTicketId,
    setActiveTicketId,
  };
}

