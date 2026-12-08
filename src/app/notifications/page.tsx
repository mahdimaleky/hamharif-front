import type { Metadata } from 'next';

import { NotificationsView } from '@/components/features/notifications/NotificationsView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'اعلان‌ها و تغییر محیط کاری',
  'مرکز اعلان‌ها و جابجایی بین نقش‌های بازیکن، والد، اپراتور، مالک، فروشنده و ادمین.',
);

export default function NotificationsPage() {
  return <NotificationsView />;
}

