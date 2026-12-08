import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CreateChallengeView } from '@/components/features/compete/CreateChallengeView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'ساخت چالش',
  'ارسال چالش دوستانه آنلاین یا رسمی حضوری در هم‌حریف.',
);

export default function CreateChallengePage() {
  return (
    <Suspense fallback={<CardListSkeleton count={2} />}>
      <CreateChallengeView />
    </Suspense>
  );
}

