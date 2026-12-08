import type { Metadata } from 'next';

import { MatchDetailView } from '@/components/features/compete/MatchDetailView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'نتیجه و جزئیات مسابقه',
  'ثبت و تأیید نتیجه، دوئل انتقام ۳۰ دقیقه‌ای، اعتراض به نتیجه و گالری خاطرات.',
);

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  return <MatchDetailView matchId={matchId} />;
}

