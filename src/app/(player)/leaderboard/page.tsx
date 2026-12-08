import type { Metadata } from 'next';

import { LeaderboardView } from '@/components/features/player/LeaderboardView';
import { buildPublicMetadata } from '@/lib/seo';
import { playerService } from '@/services';

export const metadata: Metadata = buildPublicMetadata({
  title: 'جدول قهرمانان',
  description: 'رتبه‌بندی رسمی ELO، امتیاز دوستانه و XP بازیکنان هم‌حریف.',
  path: '/leaderboard',
});

export default async function LeaderboardPage() {
  const initialLeaderboard = await playerService.getLeaderboards({
    scope: 'GLOBAL',
    rankingType: 'OFFICIAL_ELO',
    limit: 20,
  });

  return <LeaderboardView initialLeaderboard={initialLeaderboard} />;
}

