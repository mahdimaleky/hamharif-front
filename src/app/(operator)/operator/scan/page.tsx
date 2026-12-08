import type { Metadata } from 'next';

import { OperatorScanView } from '@/components/features/operator/OperatorScanView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('اسکنر QR ورود و گیت رویداد');

export default function OperatorScanPage() {
  return <OperatorScanView />;
}

