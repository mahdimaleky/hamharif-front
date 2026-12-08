import type { Metadata } from 'next';

import { OperatorWalkInView } from '@/components/features/operator/OperatorWalkInView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پذیرش سریع حضوری باجه');

export default function OperatorCheckInPage() {
  return <OperatorWalkInView />;
}

