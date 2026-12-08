import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { VenueDetailView } from '@/components/features/venues/VenueDetailView';
import { JsonLd } from '@/components/shared/JsonLd';
import { ROUTES } from '@/constants';
import {
  buildPublicMetadata,
  fetchBackendSeoMetadata,
  parseBackendJsonLd,
} from '@/lib/seo';
import { venueService } from '@/services';
import type { VenueResponse } from '@/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolveVenueByIdOrLegacySlug(
  idOrSlug: string,
): Promise<{ venue: VenueResponse | null; redirectId?: string }> {
  if (UUID_REGEX.test(idOrSlug)) {
    try {
      const venue = await venueService.getVenueById(idOrSlug);
      return { venue };
    } catch {
      return { venue: null };
    }
  }

  // Backward-compatible safe resolution for legacy slug URLs without calling `/venues/slug/{slug}`
  try {
    const res = await venueService.listVenues({ search: idOrSlug, page: 0, size: 20 });
    const matched = res.content.find((v) => v.slug === idOrSlug);
    if (matched) {
      return { venue: null, redirectId: matched.id };
    }
  } catch {
    // Fallback to empty state
  }

  return { venue: null };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { venue } = await resolveVenueByIdOrLegacySlug(id);
  const seo = venue?.slug
    ? await fetchBackendSeoMetadata(`/seo/venues/${venue.slug}`, 300)
    : null;

  return buildPublicMetadata({
    title: venue?.name || 'پروفایل مجموعه',
    description: venue?.description || undefined,
    path: ROUTES.VENUE_DETAIL(venue?.id ?? id),
    seo: seo ?? venue?.seo,
    ogImageUrl: venue?.primaryAttachmentUrl,
  });
}

export default async function VenueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { venue, redirectId } = await resolveVenueByIdOrLegacySlug(id);

  if (redirectId) {
    redirect(ROUTES.VENUE_DETAIL(redirectId));
  }

  const seo = venue?.slug
    ? await fetchBackendSeoMetadata(`/seo/venues/${venue.slug}`, 300)
    : null;
  const jsonLd = parseBackendJsonLd(seo?.jsonLd ?? venue?.seo?.jsonLd);

  return (
    <>
      <JsonLd data={jsonLd} />
      <VenueDetailView venueId={venue?.id ?? id} initialVenue={venue} />
    </>
  );
}

