import type { Metadata } from 'next';

import { VenueOwnerFinanceView } from '@/components/features/venue-owner/VenueOwnerFinanceView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل مالک مجموعه — دفترکل و قرارداد');

export default function VenueOwnerFinancePage() {
  return <VenueOwnerFinanceView />;
}

