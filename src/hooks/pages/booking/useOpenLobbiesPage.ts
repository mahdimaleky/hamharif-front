'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useJoinLobbyMutation,
  useLeaveLobbyMutation,
  useOpenLobbiesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { usePagination } from '@/hooks/shared/usePagination';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { useToast } from '@/providers/ToastProvider';
import { useAuthSessionStore } from '@/stores/auth-session';

export function useOpenLobbiesPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const workspace = useWorkspace();
  const user = useAuthSessionStore((s) => s.user);
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const pagination = usePagination(0, 12);

  const [tab, setTab] = useState<'OPEN' | 'MINE'>('OPEN');

  const lobbiesQuery = useOpenLobbiesQuery({
    cityId: workspace.activeCityId ?? undefined,
    page: pagination.page,
    size: pagination.size,
  });

  const joinMutation = useJoinLobbyMutation();
  const leaveMutation = useLeaveLobbyMutation();

  const lobbies = useMemo(() => {
    const items = lobbiesQuery.data?.content ?? [];
    if (tab === 'OPEN') return items;
    if (!user?.id) return [];
    return items.filter(
      (lobby) =>
        lobby.hostUserId === user.id ||
        lobby.participants.some((p) => p.userId === user.id && p.status === 'ACTIVE'),
    );
  }, [lobbiesQuery.data?.content, tab, user]);

  const isParticipantInLobby = useCallback(
    (lobbyId: string) => {
      if (!user?.id) return false;
      const lobby = (lobbiesQuery.data?.content ?? []).find((l) => l.bookingId === lobbyId);
      if (!lobby) return false;
      return lobby.participants.some((p) => p.userId === user.id && p.status === 'ACTIVE');
    },
    [lobbiesQuery.data?.content, user],
  );

  const isHostOfLobby = useCallback(
    (lobbyId: string) => {
      if (!user?.id) return false;
      const lobby = (lobbiesQuery.data?.content ?? []).find((l) => l.bookingId === lobbyId);
      return Boolean(lobby && lobby.hostUserId === user.id);
    },
    [lobbiesQuery.data?.content, user],
  );

  const handleJoin = useCallback(
    async (bookingId: string) => {
      if (!accessToken) {
        router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.LOBBY)}`);
        return;
      }
      if (isHostOfLobby(bookingId)) {
        showToast('شما میزبان این لابی هستید و نیازی به پیوستن مجدد ندارید.', { variant: 'info' });
        return;
      }
      try {
        await joinMutation.mutateAsync(bookingId);
      } catch {
        // Error toast already displayed by useDomainMutation
      }
    },
    [accessToken, isHostOfLobby, joinMutation, router, showToast],
  );

  const handleLeave = useCallback(
    async (bookingId: string) => {
      try {
        await leaveMutation.mutateAsync(bookingId);
      } catch {
        // Error toast already displayed by useDomainMutation
      }
    },
    [leaveMutation],
  );

  const handleShareInvite = useCallback(
    async (bookingId: string) => {
      if (typeof window === 'undefined') return;
      const url = `${window.location.origin}${ROUTES.LOBBY}?highlight=${bookingId}`;
      try {
        await navigator.clipboard.writeText(url);
        showToast('لینک دعوت لابی کپی شد.', { variant: 'success' });
      } catch {
        showToast(url, { variant: 'info' });
      }
    },
    [showToast],
  );

  return {
    tab,
    setTab,
    lobbies,
    isLoading: lobbiesQuery.isLoading,
    pageNumber: lobbiesQuery.data?.pageNumber ?? 0,
    totalPages: lobbiesQuery.data?.totalPages ?? 1,
    isFirst: lobbiesQuery.data?.isFirst ?? true,
    hasNext: lobbiesQuery.data?.hasNext ?? false,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
    isParticipantInLobby,
    isHostOfLobby,
    isJoining: joinMutation.isPending,
    isLeaving: leaveMutation.isPending,
    handleJoin,
    handleLeave,
    handleShareInvite,
  };
}
