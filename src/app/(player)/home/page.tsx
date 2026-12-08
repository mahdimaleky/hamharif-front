import type { Metadata } from 'next';

import { PlayerHomeView } from '@/components/features/player/PlayerHomeView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'خانه بازیکن',
  'پیشخوان بازیکن هم‌حریف: رزرو فعال، کیف پول، مأموریت‌ها و مجموعه‌های نزدیک.',
);

export default function PlayerHomePage() {
  return <PlayerHomeView />;
}

