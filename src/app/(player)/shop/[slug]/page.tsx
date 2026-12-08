import type { Metadata } from 'next';

import { ProductDetailView } from '@/components/features/shop/ProductDetailView';
import { buildPublicMetadata } from '@/lib/seo';
import { storeService } from '@/services';
import type { ProductResponse } from '@/types';

async function loadProductSafe(slug: string): Promise<ProductResponse | null> {
  try {
    return await storeService.getProductBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProductSafe(slug);

  return buildPublicMetadata({
    title: product?.title || 'مشخصات محصول و خرید امانی',
    description: product?.description || undefined,
    path: `/shop/${slug}`,
    ogImageUrl: product?.coverImageUrl,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await loadProductSafe(slug);

  return <ProductDetailView slug={slug} initialProduct={product} />;
}

