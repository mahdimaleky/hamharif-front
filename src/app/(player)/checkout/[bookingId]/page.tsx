import type { Metadata } from 'next';

import { CheckoutView } from '@/components/features/booking/CheckoutView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'پرداخت رزرو',
  'تکمیل پرداخت رزرو هم‌حریف از طریق کیف پول یا درگاه بانکی.',
);

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return <CheckoutView bookingId={bookingId} />;
}

