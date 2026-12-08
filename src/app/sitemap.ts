import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/seo';
import { API_BASE_URL } from '@/services/api-client';
import type { ApiResponse, PagedResponse } from '@/types';

interface SitemapVenueItem {
  id: string;
  slug: string;
  updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/venues`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/compete`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/events`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/leaderboard`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/teams`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/feed`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/support`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  // Attempt to append active public venues from backend `GET /venues` (permitAll)
  try {
    const res = await fetch(`${API_BASE_URL}/venues?page=0&size=100`, {
      headers: { 'Accept-Language': 'fa' },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const json = (await res.json()) as ApiResponse<PagedResponse<SitemapVenueItem>>;
      const venueEntries: MetadataRoute.Sitemap = (json.data?.content ?? [])
        .filter((v) => Boolean(v.id))
        .map((venue) => ({
          url: `${SITE_URL}/venues/${venue.id}`,
          lastModified: venue.updatedAt ? new Date(venue.updatedAt) : now,
          changeFrequency: 'daily',
          priority: 0.85,
        }));
      return [...staticRoutes, ...venueEntries];
    }
  } catch {
    // Safe fallback to static routes when backend is offline during build
  }

  return staticRoutes;
}

