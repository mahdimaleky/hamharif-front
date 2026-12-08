'use client';

import { ArrowRight, CheckCircle2, ShieldCheck, Star, Store, Truck } from 'lucide-react';
import Link from 'next/link';

import { EscrowPurchaseModal } from '@/components/modals/EscrowPurchaseModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { useProductDetailPage } from '@/hooks/pages/shop/useProductDetailPage';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type { ProductResponse } from '@/types';

export interface ProductDetailViewProps {
  slug: string;
  initialProduct?: ProductResponse | null;
}

/**
 * M25 — صفحه جزئیات کالا و سپر امانت (Thin View)
 */
export function ProductDetailView({ slug, initialProduct }: ProductDetailViewProps) {
  const {
    product,
    isLoading,
    activeImageIndex,
    setActiveImageIndex,
    isEscrowModalOpen,
    openEscrowCheckout,
    closeEscrowCheckout,
  } = useProductDetailPage(slug, initialProduct);

  const images = product
    ? [product.coverImageUrl, ...product.galleryImageUrls].filter((u): u is string => Boolean(u))
    : [];

  return (
    <PlayerShell>
      {isLoading ? (
        <CardListSkeleton />
      ) : !product ? (
        <EmptyState
          title="محصول پیدا نشد"
          description="احتمالاً این کالا بایگانی شده یا نشانی آن تغییر کرده است."
          actionLabel="بازگشت به فروشگاه"
          onAction={() => {
            window.location.href = ROUTES.SHOP;
          }}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <Link
              href={ROUTES.SHOP}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-hh-muted hover:text-hh-text"
            >
              <ArrowRight className="h-4 w-4" />
              بازگشت به فروشگاه امانی
            </Link>
            <Badge variant="cyan">جزئیات کالا</Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Gallery */}
            <div className="flex flex-col gap-3 lg:col-span-6">
              <Card className="flex h-72 items-center justify-center overflow-hidden p-0 sm:h-96">
                {images[activeImageIndex] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images[activeImageIndex]}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-hh-muted">
                    <Store className="h-12 w-12 text-hh-purple" />
                    <span className="text-xs">پیش‌نمایش محصول هم‌حریف</span>
                  </div>
                )}
              </Card>

              {images.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border ${
                        activeImageIndex === idx ? 'border-hh-purple' : 'border-hh-border'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={product.title} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Details & Escrow Action */}
            <div className="flex flex-col gap-4 lg:col-span-6">
              <Card className="flex flex-col gap-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={product.productType === 'DIGITAL_IN_GAME' ? 'purple' : 'cyan'}>
                    {product.productType === 'DIGITAL_IN_GAME' ? 'کالای دیجیتال' : 'تجهیزات فیزیکی'}
                  </Badge>
                  {product.gameTitle ? <Badge variant="gold">{product.gameTitle}</Badge> : null}
                  <Badge variant={product.inStock ? 'green' : 'red'}>
                    {product.inStock
                      ? `موجود (${toPersianDigits(product.stockQuantity)} عدد)`
                      : 'ناموجود'}
                  </Badge>
                </div>

                <h1 className="text-2xl font-extrabold text-hh-text">{product.title}</h1>

                <div className="flex flex-wrap items-center gap-4 text-xs text-hh-muted">
                  <span className="flex items-center gap-1 text-hh-text">
                    <Store className="h-4 w-4 text-hh-cyan" />
                    فروشنده: {product.storeName}
                  </span>
                  <span className="hh-tabular flex items-center gap-1 text-hh-gold">
                    <Star className="h-4 w-4" />
                    {toPersianDigits(product.rating.toFixed(1))}
                  </span>
                  <span className="hh-tabular">
                    {toPersianDigits(product.salesCount)} فروش موفق
                  </span>
                </div>

                <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-hh-muted">قیمت نهایی:</span>
                    <div className="text-end">
                      <p className="hh-tabular text-2xl font-extrabold text-hh-gold">
                        {formatCurrencyIrr(product.effectivePriceIrr)}
                      </p>
                      {product.discountPriceIrr && product.discountPriceIrr < product.priceIrr ? (
                        <p className="hh-tabular text-xs text-hh-muted line-through">
                          {formatCurrencyIrr(product.priceIrr)}
                        </p>
                      ) : null}
                      <p className="hh-tabular text-[11px] text-hh-muted">
                        {formatCurrencyIrr(product.effectivePriceIrr, { unit: 'IRR' })}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm leading-7 text-hh-muted">
                  {product.description ??
                    'خرید این محصول از طریق حساب امانی هم‌حریف انجام شده و پس از تایید تحویل، در کلکسیون رسمی بازیکن ثبت می‌شود.'}
                </p>

                <div className="grid gap-2 text-xs text-hh-muted">
                  <div className="flex items-center gap-2 text-hh-green">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    نگهداری امن مبلغ در حساب امانی تا ۴۸ ساعت پس از ارسال
                  </div>
                  <div className="flex items-center gap-2 text-hh-cyan">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ثبت خودکار مالکیت در کلکسیون تاییدشده بازیکن
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 shrink-0 text-hh-purple" />
                    {product.productType === 'DIGITAL_IN_GAME'
                      ? 'تحویل دیجیتال روی اکانت بازی شما'
                      : `${product.allowShipping ? 'ارسال پستی با کد پیگیری ۲۴ رقمی' : ''} ${
                          product.allowVenuePickup ? '• تحویل حضوری در سالن' : ''
                        }`}
                  </div>
                </div>

                <Button
                  fullWidth
                  disabled={!product.inStock}
                  onClick={openEscrowCheckout}
                  startIcon={<ShieldCheck className="h-4 w-4" />}
                >
                  خرید امن با سپر امانت
                </Button>
              </Card>
            </div>
          </div>
        </div>
      )}

      <EscrowPurchaseModal
        product={product}
        isOpen={isEscrowModalOpen}
        onClose={closeEscrowCheckout}
      />
    </PlayerShell>
  );
}
