import type { Metadata } from 'next';

import { OperatorRefereeView } from '@/components/features/operator/OperatorRefereeView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('کنسول داوری مسابقات رسمی');

export default function OperatorRefereePage() {
  return <OperatorRefereeView />;
}

