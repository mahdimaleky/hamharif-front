import type { MetadataRoute } from 'next';

import { PRIVATE_ROUTE_PREFIXES } from '@/constants';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/venues',
          '/shop',
          '/compete',
          '/events',
          '/leaderboard',
          '/teams',
          '/feed',
          '/support',
        ],
        disallow: [
          ...PRIVATE_ROUTE_PREFIXES.map((prefix) => `${prefix}`),
          '/api/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

