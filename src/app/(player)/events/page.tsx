import type { Metadata } from 'next';

import { EventsListView } from '@/components/features/events/EventsListView';
import { buildPublicMetadata } from '@/lib/seo';
import { eventService } from '@/services';

export const revalidate = 120;

export const metadata: Metadata = buildPublicMetadata({
  title: 'رویدادهای گیمینگ و ورزشی، واچ‌پارتی و بلیت تماشا',
  description:
    'مشاهده رویدادهای حضوری مجموعه‌ها، خرید بلیت دیجیتال با QR و همتایابی با گیمرها و تماشاگران هم‌سطح در سالن.',
  path: '/events',
});

export default async function EventsPage() {
  const initialEvents = await eventService.listEvents({ page: 0, size: 12 }).catch(() => null);
  return <EventsListView initialEvents={initialEvents} />;
}

