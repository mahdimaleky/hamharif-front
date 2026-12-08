import type { Metadata } from 'next';

import { OpenLobbiesView } from '@/components/features/booking/OpenLobbiesView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'لابی دنگی',
  'پیوستن به لابی‌های باز اشتراکی و پرداخت سهم هر بازیکن در هم‌حریف.',
);

export default function LobbyPage() {
  return <OpenLobbiesView />;
}

