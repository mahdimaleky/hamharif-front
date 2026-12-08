import type { Metadata } from 'next';

import { VenueOwnerOverviewView } from '@/components/features/venue-owner/VenueOwnerOverviewView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل مالک مجموعه — شعب و تجهیزات');

export default function VenueOwnerHomePage() {
  return <VenueOwnerOverviewView />;
}

