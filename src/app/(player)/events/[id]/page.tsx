import type { Metadata } from 'next';

import { EventDetailView } from '@/components/features/events/EventDetailView';
import { JsonLd } from '@/components/shared/JsonLd';
import {
  buildPublicMetadata,
  fetchBackendSeoMetadata,
  parseBackendJsonLd,
} from '@/lib/seo';
import { eventService } from '@/services';
import type { SpectatorEventResponse } from '@/types';

async function loadEventSafe(id: string): Promise<SpectatorEventResponse | null> {
  try {
    return await eventService.getEventById(id);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await loadEventSafe(id);
  const seo = event?.slug ? await fetchBackendSeoMetadata(`/seo/events/${event.slug}`, 300) : null;

  return buildPublicMetadata({
    title: event?.title || 'جزئیات رویداد و بلیت تماشا',
    description: event?.description || undefined,
    path: `/events/${id}`,
    seo: seo ?? event?.seo,
    ogImageUrl: event?.coverUrl,
  });
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await loadEventSafe(id);
  const seo = event?.slug ? await fetchBackendSeoMetadata(`/seo/events/${event.slug}`, 300) : null;
  const jsonLd = parseBackendJsonLd(seo?.jsonLd ?? event?.seo?.jsonLd);

  return (
    <>
      <JsonLd data={jsonLd} />
      <EventDetailView eventId={id} initialEvent={event} />
    </>
  );
}

