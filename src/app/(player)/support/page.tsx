import type { Metadata } from 'next';

import { SupportView } from '@/components/features/support/SupportView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'مرکز پشتیبانی، سوالات متداول و ثبت تیکت',
  description:
    'راهنمای قوانین رزرو، فروشگاه امانی، داوری مسابقات و سیستم پشتیبانی آنلاین تیکتینگ هم‌حریف.',
  path: '/support',
});

export default function SupportPage() {
  return <SupportView />;
}

