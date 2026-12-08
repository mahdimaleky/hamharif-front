import type { Metadata } from 'next';

import { WalletView } from '@/components/features/wallet/WalletView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'کیف پول',
  'موجودی ریالی، شارژ آنلاین و تاریخچه تراکنش‌های کیف پول هم‌حریف.',
);

export default function WalletPage() {
  return <WalletView />;
}

