import type { Metadata } from 'next';

import { CollectionView } from '@/components/features/player/CollectionView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'کلکسیون تأییدشده',
  'آیتم‌های تأییدشده از خریدهای امن فروشگاه هم‌حریف.',
);

export default function CollectionPage() {
  return <CollectionView />;
}

