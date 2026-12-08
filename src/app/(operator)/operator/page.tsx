import type { Metadata } from 'next';

import { OperatorLiveHallView } from '@/components/features/operator/OperatorLiveHallView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل اپراتور شعبه — سالن زنده');

export default function OperatorHomePage() {
  return <OperatorLiveHallView />;
}

