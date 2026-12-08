import type { Metadata } from 'next';

import { SellerOrdersView } from '@/components/features/seller/SellerOrdersView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل فروشنده — میز سفارش‌ها');

export default function SellerOrdersPage() {
  return <SellerOrdersView />;
}

