import type { Metadata } from 'next';

import { SocialFeedView } from '@/components/features/social/SocialFeedView';
import { buildPublicMetadata } from '@/lib/seo';
import { socialService } from '@/services';

export const revalidate = 60;

export const metadata: Metadata = buildPublicMetadata({
  title: 'فید اجتماعی جامعه بازیکنان و مجموعه‌ها',
  description:
    'پست‌های بازیکنان، نتایج مسابقات، هم‌تیمی‌یابی و رویدادهای مجموعه‌های هم‌حریف.',
  path: '/feed',
});

export default async function FeedPage() {
  const initialPosts = await socialService.listPosts({ page: 0, size: 12 }).catch(() => null);
  return <SocialFeedView initialPosts={initialPosts} />;
}

