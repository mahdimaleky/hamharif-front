import type { Metadata } from 'next';

import { TeamsView } from '@/components/features/player/TeamsView';
import { buildPublicMetadata } from '@/lib/seo';
import { teamService } from '@/services';

export const metadata: Metadata = buildPublicMetadata({
  title: 'تیم‌ها و کلن‌ها',
  description: 'مدیریت تیم‌ها، کلن‌های رقابتی، دعوت هم‌تیمی‌ها و رنکینگ تیمی در هم‌حریف.',
  path: '/teams',
});

export default async function TeamsPage() {
  const initialTeams = await teamService.listTeams({ page: 0, size: 10 });
  return <TeamsView initialTeams={initialTeams} />;
}

