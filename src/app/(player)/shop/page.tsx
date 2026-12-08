import type { Metadata } from 'next';

import { ShopCatalogView } from '@/components/features/shop/ShopCatalogView';
import { buildPublicMetadata } from '@/lib/seo';
import { storeService } from '@/services';

export const revalidate = 120;

export const metadata: Metadata = buildPublicMetadata({
  title: 'فروشگاه امانی تجهیزات ورزشی و کالاهای دیجیتال گیمینگ',
  description:
    'خرید امن اسکین، آیتم‌های درون‌بازی و تجهیزات ورزش‌های سالنی با تضمین امانت هم‌حریف (Escrow) و ثبت در کلکسیون تاییدشده.',
  path: '/shop',
});

export default async function ShopPage() {
  const [initialProducts, initialStores] = await Promise.all([
    storeService.listProducts({ page: 0, size: 12 }).catch(() => null),
    storeService.listStores({ page: 0, size: 10 }).catch(() => null),
  ]);

  return <ShopCatalogView initialProducts={initialProducts} initialStores={initialStores} />;
}

