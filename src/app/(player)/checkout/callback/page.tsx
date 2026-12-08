import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CheckoutCallbackView } from '@/components/features/booking/CheckoutCallbackView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'نتیجه پرداخت',
  'بررسی و تایید نتیجه بازگشت از درگاه پرداخت.',
);

export default function CheckoutCallbackPage() {
  return (
    <Suspense fallback={<CardListSkeleton count={1} />}>
      <CheckoutCallbackView />
    </Suspense>
  );
}

