'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import { useVenueReviewModal } from '@/hooks/pages/modals/useVenueReviewModal';
import {
  useVenueByIdQuery,
  useVenueGamesQuery,
  useVenueHappyHourQuery,
  useVenueResourcesQuery,
  useVenueReviewsQuery,
  useVenueSlotsQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { chatService } from '@/services/chat.service';
import { socialService } from '@/services/social.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { EquipmentTypeEnum, VenueResponse } from '@/types';

export type VenueDetailTab = 'ABOUT' | 'RESOURCES' | 'REVIEWS';

export function useVenueDetailPage(venueId: string, initialVenue: VenueResponse | null) {
  const router = useRouter();
  const { showToast } = useToast();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const [activeTab, setActiveTab] = useState<VenueDetailTab>('ABOUT');
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentTypeEnum | 'ALL'>('ALL');
  const [reviewsPage, setReviewsPage] = useState(0);
  const [isInitiatingChat, setIsInitiatingChat] = useState(false);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Core profile (GET /api/v1/venues/{id}) + 5 dependent UUID sub-endpoints
  const venueQuery = useVenueByIdQuery(venueId);
  const venue = venueQuery.data ?? initialVenue;

  const resourcesQuery = useVenueResourcesQuery(venueId);
  const gamesQuery = useVenueGamesQuery(venueId);
  const availableSlotsQuery = useVenueSlotsQuery(venueId, { date: todayIso });
  const happyHourQuery = useVenueHappyHourQuery(venueId);
  const reviewsQuery = useVenueReviewsQuery(venueId, reviewsPage);

  const venuePostsQuery = useQuery({
    queryKey: ['social', 'posts', 'venue', venueId],
    queryFn: () => socialService.listVenuePosts(venueId, { page: 0, size: 5 }),
    enabled: Boolean(venueId && accessToken),
  });
  const reviewModal = useVenueReviewModal(venueId);

  const allResources = useMemo(
    () =>
      resourcesQuery.data && resourcesQuery.data.length > 0
        ? resourcesQuery.data
        : (venue?.resources ?? []),
    [resourcesQuery.data, venue?.resources],
  );

  const equipmentTypes = useMemo(() => {
    const set = new Set<EquipmentTypeEnum>();
    allResources.forEach((r) => set.add(r.equipmentType));
    return Array.from(set);
  }, [allResources]);

  const filteredResources = useMemo(() => {
    if (selectedEquipment === 'ALL') return allResources;
    return allResources.filter((r) => r.equipmentType === selectedEquipment);
  }, [allResources, selectedEquipment]);

  const directionsUrl = useMemo(() => {
    if (venue?.latitude && venue?.longitude) {
      return `https://maps.google.com/?q=${venue.latitude},${venue.longitude}`;
    }
    if (venue?.address) {
      return `https://maps.google.com/?q=${encodeURIComponent(venue.address)}`;
    }
    return null;
  }, [venue]);

  const handleOpenChat = useCallback(async () => {
    if (!venue) return;
    if (!accessToken) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.VENUE_DETAIL(venueId))}`);
      return;
    }

    setIsInitiatingChat(true);
    try {
      const conversation = await chatService.initiateConversation({
        venueId: venue.id,
        contextType: 'BOOKING_INQUIRY',
      });
      router.push(`${ROUTES.CHAT}?conversationId=${conversation.id}`);
    } catch (err) {
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsInitiatingChat(false);
    }
  }, [accessToken, router, showToast, venue, venueId]);

  const effectiveHappyHour = useMemo(() => {
    if (happyHourQuery.data) return happyHourQuery.data;
    if (!venue?.happyHourEnabled) return null;
    return {
      venueId: venue.id,
      isEnabled: venue.happyHourEnabled,
      startTime: venue.happyHourStartTime ?? '14:00',
      endTime: venue.happyHourEndTime ?? '18:00',
      discountPercentage: venue.happyHourDiscountPercent ?? 20,
      isCurrentlyActive: false,
    };
  }, [happyHourQuery.data, venue]);

  return {
    venue,
    isLoading: venueQuery.isLoading && !initialVenue,
    activeTab,
    setActiveTab,
    equipmentTypes,
    selectedEquipment,
    setSelectedEquipment,
    filteredResources,
    venueGames: gamesQuery.data ?? [],
    availableSlots: availableSlotsQuery.data ?? [],
    happyHour: effectiveHappyHour,
    reviews: reviewsQuery.data?.content ?? [],
    venuePosts: venuePostsQuery.data?.content ?? [],
    reviewsTotalPages: reviewsQuery.data?.totalPages ?? 1,
    reviewsPage,
    setReviewsPage,
    directionsUrl,
    isInitiatingChat,
    handleOpenChat,
    reviewModal,
  };
}
