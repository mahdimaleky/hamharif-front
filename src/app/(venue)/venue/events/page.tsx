import type { Metadata } from 'next';

import { VenueOwnerEventsView } from '@/components/features/venue-owner/VenueOwnerEventsView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل مالک مجموعه — تورنمنت و رویداد');

export default function VenueOwnerEventsPage() {
  return <VenueOwnerEventsView />;
}

