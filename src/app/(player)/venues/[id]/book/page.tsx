import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { VenueBookView } from '@/components/features/venues/VenueBookView';
import { ROUTES } from '@/constants';
import { buildPrivateMetadata } from '@/lib/seo';
import { venueService } from '@/services';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = buildPrivateMetadata(
  'انتخاب سانس و رزرو',
  'انتخاب دستگاه، زمان سانس و قفل ۱۰ دقیقه‌ای ظرفیت در هم‌حریف.',
);

export default async function VenueBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    try {
      const res = await venueService.listVenues({ search: id, page: 0, size: 20 });
      const matched = res.content.find((v) => v.slug === id);
      if (matched) {
        redirect(ROUTES.VENUE_BOOK(matched.id));
      }
    } catch {
      // Render view safely if backend unavailable
    }
  }

  return <VenueBookView venueId={id} />;
}

