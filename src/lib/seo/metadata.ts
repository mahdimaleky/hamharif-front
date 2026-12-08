import type { Metadata } from 'next';

import { API_BASE_URL } from '@/services/api-client';
import type { ApiResponse, SeoMetadata } from '@/types';

import {
  DEFAULT_INDEX_ROBOTS,
  DEFAULT_NOINDEX_ROBOTS,
  SEO_DEFAULTS,
  SITE_URL,
} from './seo-config';

export function buildAbsoluteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function buildPublicMetadata(options: {
  title?: string;
  description?: string;
  path?: string;
  seo?: SeoMetadata | null;
  keywords?: string[];
  ogImageUrl?: string;
}): Metadata {
  const title = options.seo?.metaTitle || options.title || SEO_DEFAULTS.defaultTitle;
  const description =
    options.seo?.metaDescription || options.description || SEO_DEFAULTS.defaultDescription;
  const canonical =
    options.seo?.canonicalUrl || buildAbsoluteUrl(options.path ?? '/');
  const ogImage = options.seo?.ogImageUrl || options.ogImageUrl;

  return {
    title,
    description,
    keywords: options.seo?.keywords ?? options.keywords ?? [...SEO_DEFAULTS.keywords],
    alternates: {
      canonical,
    },
    robots: DEFAULT_INDEX_ROBOTS,
    openGraph: {
      title: options.seo?.ogTitle || title,
      description: options.seo?.ogDescription || description,
      url: canonical,
      siteName: SEO_DEFAULTS.siteName,
      locale: SEO_DEFAULTS.locale,
      type: 'website',
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: options.seo?.ogTitle || title,
      description: options.seo?.ogDescription || description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export function buildPrivateMetadata(title: string, description?: string): Metadata {
  return {
    title,
    description: description ?? SEO_DEFAULTS.defaultDescription,
    robots: DEFAULT_NOINDEX_ROBOTS,
  };
}

/**
 * Fetches dynamic SEO metadata from public `/api/v1/seo/*` endpoints during SSR/ISR.
 * Always fails safely to `null` if backend is unreachable or returns non-2xx.
 */
export async function fetchBackendSeoMetadata(
  seoPath: string,
  revalidateSeconds = 300,
): Promise<SeoMetadata | null> {
  try {
    const cleanPath = seoPath.startsWith('/') ? seoPath : `/${seoPath}`;
    const res = await fetch(`${API_BASE_URL}${cleanPath}`, {
      headers: {
        'Accept-Language': 'fa',
      },
      next: { revalidate: revalidateSeconds },
    });

    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<SeoMetadata>;
    return json.data ?? null;
  } catch {
    return null;
  }
}

