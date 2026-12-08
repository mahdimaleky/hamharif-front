'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { useMyVenuesQuery, useVenueReviewsQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { venueService } from '@/services';
import type { OperatorRoleEnum } from '@/types';

export function useVenueOwnerStaffPage() {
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

  const [newOperatorUserId, setNewOperatorUserId] = useState('');
  const [newOperatorRole, setNewOperatorRole] = useState<OperatorRoleEnum>('VENUE_OPERATOR');
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const operatorsQuery = useQuery({
    queryKey: ['venue-management', effectiveVenueId, 'operators'],
    queryFn: () => venueService.getOperators(effectiveVenueId),
    enabled: Boolean(effectiveVenueId),
  });

  const reviewsQuery = useVenueReviewsQuery(effectiveVenueId || undefined, 0);

  const assignMutation = useDomainMutation({
    mutationFn: () =>
      venueService.assignOperator(effectiveVenueId, {
        userId: newOperatorUserId.trim(),
        role: newOperatorRole,
      }),
    successMessage: 'پرسنل جدید به شعبه اختصاص داده شد.',
    onSuccess: () => {
      setNewOperatorUserId('');
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'operators'],
      });
    },
  });

  const removeMutation = useDomainMutation({
    mutationFn: (operatorId: string) => venueService.removeOperator(effectiveVenueId, operatorId),
    successMessage: 'دسترسی پرسنل از شعبه حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'operators'],
      });
    },
  });

  const replyReviewMutation = useDomainMutation({
    mutationFn: ({ reviewId, replyComment }: { reviewId: string; replyComment: string }) =>
      venueService.replyReview(effectiveVenueId, reviewId, { replyComment }),
    successMessage: 'پاسخ مدیریت به نظر بازیکن ثبت شد.',
    onSuccess: () => {
      setReplyingReviewId(null);
      setReplyText('');
      void queryClient.invalidateQueries({ queryKey: ['venues', effectiveVenueId, 'reviews'] });
    },
  });

  const handleAssignOperator = useCallback(async () => {
    if (!effectiveVenueId || !newOperatorUserId.trim()) return;
    await assignMutation.mutateAsync();
  }, [assignMutation, effectiveVenueId, newOperatorUserId]);

  const handleReplyReview = useCallback(async () => {
    if (!effectiveVenueId || !replyingReviewId || !replyText.trim()) return;
    await replyReviewMutation.mutateAsync({
      reviewId: replyingReviewId,
      replyComment: replyText.trim(),
    });
  }, [effectiveVenueId, replyReviewMutation, replyText, replyingReviewId]);

  return {
    myVenues,
    effectiveVenueId,
    switchVenue,
    operators: operatorsQuery.data ?? [],
    reviews: reviewsQuery.data?.content ?? [],
    isLoading: operatorsQuery.isLoading || reviewsQuery.isLoading,
    newOperatorUserId,
    setNewOperatorUserId,
    newOperatorRole,
    setNewOperatorRole,
    assignPending: assignMutation.isPending,
    removePending: removeMutation.isPending,
    handleAssignOperator,
    handleRemoveOperator: (opId: string) => removeMutation.mutate(opId),
    replyingReviewId,
    setReplyingReviewId,
    replyText,
    setReplyText,
    replyPending: replyReviewMutation.isPending,
    handleReplyReview,
  };
}

