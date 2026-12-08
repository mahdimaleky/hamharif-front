import type { Metadata } from 'next';

import { MissionsHubView } from '@/components/features/loyalty/MissionsHubView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('مأموریت‌ها، گردونه، پیش‌بینی و اشتراک پرو');

export default function MissionsPage() {
  return <MissionsHubView />;
}

