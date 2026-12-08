import type { Metadata } from 'next';

import { BookingsListView } from '@/components/features/booking/BookingsListView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'سوابق رزرو',
  'فهرست رزروهای آینده و تاریخچه سانس‌های هم‌حریف.',
);

export default function BookingsListPage() {
  return <BookingsListView />;
}

