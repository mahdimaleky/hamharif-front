'use client';

import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { useCreateVenueReviewMutation } from '@/hooks/queries/useVenueBookingQueries';
import { loyaltyService } from '@/services/loyalty.service';
import { useAuthSessionStore } from '@/stores/auth-session';

/**
 * X16 — ثبت تجربه و استفاده از پاداش / کوپن‌های من
 */
export function useVenueReviewModal(venueId: string) {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const [isOpen, setIsOpen] = useState(false);
  const [ratingCleanliness, setRatingCleanliness] = useState(5);
  const [ratingEquipment, setRatingEquipment] = useState(5);
  const [ratingStaff, setRatingStaff] = useState(5);
  const [ratingSportsmanship, setRatingSportsmanship] = useState(5);
  const [comment, setComment] = useState('');

  const createReviewMutation = useCreateVenueReviewMutation(venueId);

  const vouchersQuery = useQuery({
    queryKey: ['loyalty', 'vouchers', 'me', 0],
    queryFn: () => loyaltyService.getMyVouchers({ page: 0, size: 5 }),
    enabled: Boolean(accessToken) && isOpen,
  });

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const submitReview = useCallback(async () => {
    await createReviewMutation.mutateAsync({
      ratingCleanliness,
      ratingEquipment,
      ratingStaff,
      ratingSportsmanship,
      comment: comment.trim() || undefined,
    });
    setComment('');
    setIsOpen(false);
  }, [
    comment,
    createReviewMutation,
    ratingCleanliness,
    ratingEquipment,
    ratingSportsmanship,
    ratingStaff,
  ]);

  return {
    isOpen,
    openModal,
    closeModal,
    ratingCleanliness,
    setRatingCleanliness,
    ratingEquipment,
    setRatingEquipment,
    ratingStaff,
    setRatingStaff,
    ratingSportsmanship,
    setRatingSportsmanship,
    comment,
    setComment,
    vouchers: vouchersQuery.data?.content ?? [],
    isSubmitting: createReviewMutation.isPending,
    submitReview,
  };
}

