import type { Metadata } from 'next';

import { SellerFinanceView } from '@/components/features/seller/SellerFinanceView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل فروشنده — دفترکل و قرارداد');

export default function SellerFinancePage() {
  return <SellerFinanceView />;
}

