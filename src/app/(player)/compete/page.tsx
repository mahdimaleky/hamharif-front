import type { Metadata } from 'next';

import { CompeteArenaView } from '@/components/features/compete/CompeteArenaView';
import { buildPublicMetadata } from '@/lib/seo';
import { tournamentService } from '@/services';

export const metadata: Metadata = buildPublicMetadata({
  title: 'میدان رقابت و تورنمنت‌ها',
  description:
    'پیدا کردن حریف هم‌سطح، چالش‌های آنلاین و حضوری، و تورنمنت‌های رسمی هم‌حریف.',
  path: '/compete',
});

export default async function CompetePage() {
  const initialTournaments = await tournamentService.listTournaments({ page: 0, size: 6 });
  return <CompeteArenaView initialTournaments={initialTournaments} />;
}

