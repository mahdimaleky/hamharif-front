import type { Metadata } from 'next';

import { ShopOrdersView } from '@/components/features/shop/ShopOrdersView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('سفارش‌های امانی من');

export default function ShopOrdersPage() {
  return <ShopOrdersView />;
}

