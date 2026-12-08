import type { Metadata } from 'next';

import { VenuesDiscoveryView } from '@/components/features/venues/VenuesDiscoveryView';
import { buildPublicMetadata } from '@/lib/seo';
import { venueService } from '@/services';

export const metadata: Metadata = buildPublicMetadata({
  title: 'جستجو و کشف مجموعه‌های گیمینگ و ورزشی',
  description:
    'کشف نزدیک‌ترین گیم‌نت‌ها، سالن‌های فوتسال، پدل، بیلیارد و بردگیم همراه با فیلتر خانواده، ساعت خوش و رزرو آنلاین.',
  path: '/venues',
});

export default async function VenuesDiscoveryPage() {
  const initialVenues = await venueService.listVenues({ page: 0, size: 12 });
  return <VenuesDiscoveryView initialVenues={initialVenues} />;
}

