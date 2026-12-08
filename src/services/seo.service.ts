import { safePublicGet } from './api-client';
import type { SeoMetadata } from '@/types';

export const seoService = {
  getLandingSeo: () =>
    safePublicGet<SeoMetadata | null>('/seo/landing', null, { skipAuthHeader: true }),

  getVenueSeo: (slug: string) =>
    safePublicGet<SeoMetadata | null>(`/seo/venues/${encodeURIComponent(slug)}`, null, {
      skipAuthHeader: true,
    }),

  getTournamentSeo: (slug: string) =>
    safePublicGet<SeoMetadata | null>(`/seo/tournaments/${encodeURIComponent(slug)}`, null, {
      skipAuthHeader: true,
    }),

  getEventSeo: (slug: string) =>
    safePublicGet<SeoMetadata | null>(`/seo/events/${encodeURIComponent(slug)}`, null, {
      skipAuthHeader: true,
    }),

  getPlayerSeo: (userId: string) =>
    safePublicGet<SeoMetadata | null>(`/seo/players/${userId}`, null, {
      skipAuthHeader: true,
    }),
};

