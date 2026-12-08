import type { Metadata } from 'next';

import { BookingDetailView } from '@/components/features/booking/BookingDetailView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'بلیت رزرو و QR',
  'کد ورود پویا و جزئیات سانس رزروشده در هم‌حریف.',
);

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return <BookingDetailView bookingId={bookingId} />;
}

