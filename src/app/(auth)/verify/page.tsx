import type { Metadata } from 'next';
import { Suspense } from 'react';

import { VerifyView } from '@/components/features/auth/VerifyView';
import { HomeSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'تأیید شماره موبایل',
  'تأیید کد ۵ رقمی پیامک‌شده برای ورود به هم‌حریف.',
);

export default function VerifyPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <VerifyView />
    </Suspense>
  );
}

