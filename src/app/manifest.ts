import type { MetadataRoute } from 'next';

import { ROUTES } from '@/constants';
import { SEO_DEFAULTS } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO_DEFAULTS.siteName,
    short_name: SEO_DEFAULTS.shortName,
    description: SEO_DEFAULTS.defaultDescription,
    start_url: ROUTES.LANDING,
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    dir: 'rtl',
    lang: 'fa',
    background_color: '#090B18',
    theme_color: '#090B18',
    categories: ['games', 'sports', 'social', 'shopping'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'کشف مجموعه‌ها',
        short_name: 'مجموعه‌ها',
        url: ROUTES.VENUES,
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'میدان رقابت',
        short_name: 'رقابت',
        url: ROUTES.COMPETE,
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'فروشگاه امن',
        short_name: 'فروشگاه',
        url: ROUTES.SHOP,
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}

