import type { Metadata } from 'next';

import { VenueOwnerStaffView } from '@/components/features/venue-owner/VenueOwnerStaffView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل مالک مجموعه — پرسنل و نظرات');

export default function VenueOwnerStaffPage() {
  return <VenueOwnerStaffView />;
}

