'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useEventsQuery,
  useMyEventTicketsQuery,
} from '@/hooks/queries/useEventStoreQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type {
  EventCategoryEnum,
  PagedResponse,
  SpectatorEventSummaryResponse,
} from '@/types';

export const EVENT_CATEGORY_LABELS: Record<EventCategoryEnum, string> = {
  ESPORTS_TOURNAMENT: 'پخش و فینال ورزش الکترونیک',
  PHYSICAL_SPORTS_MATCH: 'مسابقه ورزشی حضوری',
  COMMUNITY_MEETUP: 'گردهمایی جامعه بازیکنان',
  WORKSHOP_EXHIBITION: 'کارگاه و نمایشگاه گیمینگ',
  OTHER: 'سایر رویدادها',
};

export function useEventsPage(initialEvents?: PagedResponse<SpectatorEventSummaryResponse> | null) {
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<EventCategoryEnum | 'ALL'>('ALL');
  const [page, setPage] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const eventsQuery = useEventsQuery({
    page,
    size: 12,
    search: search.trim() || undefined,
    category: category === 'ALL' ? undefined : category,
  });

  const myTicketsQuery = useMyEventTicketsQuery({ page: 0, size: 10 }, isAuthenticated);

  const events = useMemo(() => {
    const fetched = eventsQuery.data?.content;
    if (fetched && fetched.length > 0) return fetched;
    if (!search.trim() && category === 'ALL' && page === 0 && initialEvents?.content) {
      return initialEvents.content;
    }
    return fetched ?? [];
  }, [category, eventsQuery.data, initialEvents, page, search]);

  const totalPages = eventsQuery.data?.totalPages ?? initialEvents?.totalPages ?? 1;

  const handleCategoryChange = useCallback((next: EventCategoryEnum | 'ALL') => {
    setCategory(next);
    setPage(0);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(0);
  }, []);

  const openTicketModal = useCallback((ticketId: string) => {
    setSelectedTicketId(ticketId);
  }, []);

  const closeTicketModal = useCallback(() => {
    setSelectedTicketId(null);
  }, []);

  return {
    isAuthenticated,
    search,
    category,
    page,
    totalPages,
    events,
    myTickets: myTicketsQuery.data?.content ?? [],
    isLoading: eventsQuery.isLoading && !initialEvents,
    selectedTicketId,
    setPage,
    handleCategoryChange,
    handleSearchChange,
    openTicketModal,
    closeTicketModal,
  };
}

