import type { Metadata } from 'next';

import { SellerOverviewView } from '@/components/features/seller/SellerOverviewView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل فروشنده — فروشگاه و محصولات');

export default function SellerHomePage() {
  return <SellerOverviewView />;
}

