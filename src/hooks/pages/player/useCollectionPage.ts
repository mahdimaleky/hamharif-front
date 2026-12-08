'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { useMyCollectionQuery } from '@/hooks/queries/usePlayerMatchQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { usePagination } from '@/hooks/shared/usePagination';
import { playerService } from '@/services/player.service';

/**
 * M27 — کلکسیون تأییدشده بازیکن (VerifiedCollection)
 */
export function useCollectionPage() {
  const queryClient = useQueryClient();
  const pagination = usePagination(0, 12);
  const [selectedGameId, setSelectedGameId] = useState<string>('');

  const gamesQuery = useGamesQuery();
  const collectionQuery = useMyCollectionQuery({
    gameId: selectedGameId || undefined,
    page: pagination.page,
    size: pagination.size,
  });

  const toggleFeaturedMutation = useDomainMutation({
    mutationFn: (collectionId: string) => playerService.toggleCollectionFeatured(collectionId),
    successMessage: 'وضعیت نمایش در پاسپورت به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['players', 'me', 'collection'] });
    },
  });

  const handleToggleFeatured = useCallback(
    (collectionId: string) => {
      toggleFeaturedMutation.mutate(collectionId);
    },
    [toggleFeaturedMutation],
  );

  return {
    games: gamesQuery.data ?? [],
    selectedGameId,
    setSelectedGameId: (id: string) => {
      setSelectedGameId(id);
      pagination.resetPage();
    },
    items: collectionQuery.data?.content ?? [],
    isLoading: collectionQuery.isLoading,
    pageNumber: collectionQuery.data?.pageNumber ?? 0,
    totalPages: collectionQuery.data?.totalPages ?? 1,
    isFirst: collectionQuery.data?.isFirst ?? true,
    hasNext: collectionQuery.data?.hasNext ?? false,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
    isToggling: toggleFeaturedMutation.isPending,
    handleToggleFeatured,
  };
}

