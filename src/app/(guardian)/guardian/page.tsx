import type { Metadata } from 'next';

import { GuardianHubView } from '@/components/features/guardian/GuardianHubView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('هاب والدین و سلامت تفریح');

export default function GuardianPage() {
  return <GuardianHubView />;
}

