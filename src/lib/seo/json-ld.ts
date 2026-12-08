import { SEO_DEFAULTS, SITE_URL } from './seo-config';

export function buildWebsiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO_DEFAULTS.siteName,
    alternateName: 'HAMHARIF',
    url: SITE_URL,
    inLanguage: 'fa-IR',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/venues?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function parseBackendJsonLd(rawJsonLd?: string | null): Record<string, unknown> | null {
  if (!rawJsonLd) return null;
  try {
    return JSON.parse(rawJsonLd) as Record<string, unknown>;
  } catch {
    return null;
  }
}

