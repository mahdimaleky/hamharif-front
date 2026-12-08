import type { Metadata } from 'next';

import { ProfilePassportView } from '@/components/features/player/ProfilePassportView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'پاسپورت گیمر',
  'پروفایل رقابتی، ELO، نرخ برد، بازی‌ها و افتخارات بازیکن در هم‌حریف.',
);

export default function MyProfilePage() {
  return <ProfilePassportView />;
}

