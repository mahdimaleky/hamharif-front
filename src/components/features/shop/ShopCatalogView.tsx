'use client';

import { PackageCheck, Search, ShieldCheck, Star, Store } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useShopPage } from '@/hooks/pages/shop/useShopPage';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type {
  PagedResponse,
  ProductSummaryResponse,
  StoreSummaryResponse,
} from '@/types';

export interface ShopCatalogViewProps {
  initialProducts?: PagedResponse<ProductSummaryResponse> | null;
  initialStores?: PagedResponse<StoreSummaryResponse> | null;
}

/**
 * M24 — فروشگاه و کشف کالاهای دیجیتال و تجهیزات با سپر امانت (Thin View)
 */
export function ShopCatalogView({ initialProducts, initialStores }: ShopCatalogViewProps) {
  const {
    isAuthenticated,
    search,
    setSearch,
    productType,
    setProductType,
    selectedStoreId,
    setSelectedStoreId,
    inStockOnly,
    setInStockOnly,
    discountedOnly,
    setDiscountedOnly,
    page,
    setPage,
    totalPages,
    stores,
    products,
    activeEscrowCount,
    isLoading,
    resetFilters,
  } = useShopPage({ initialProducts, initialStores });

  return (
    <PlayerShell>
      <div className="flex flex-col gap-6">
        <section className="rounded-[var(--radius-lg)] border border-hh-border bg-gradient-to-l from-hh-surface via-hh-raised/90 to-hh-bg p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="cyan">فروشگاه امانی هم‌حریف</Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
                بازارچه تجهیزات ورزشی و کالاهای دیجیتال گیمینگ
              </h1>
              <p className="mt-1 text-xs leading-6 text-hh-muted">
                تمامی خریدها تحت پوشش <span className="text-hh-cyan">سپر امانت هم‌حریف</span> حفاظت می‌شوند و پس از تایید تحویل، در کلکسیون رسمی شما ثبت می‌گردند.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isAuthenticated ? (
                <Link href={ROUTES.SHOP_ORDERS}>
                  <Button variant="secondary" size="sm" startIcon={<PackageCheck className="h-4 w-4" />}>
                    سفارش‌های امانی من
                    {activeEscrowCount > 0 ? ` (${toPersianDigits(activeEscrowCount)})` : ''}
                  </Button>
                </Link>
              ) : null}
              <Link href={`${ROUTES.PROFILE}/collection`}>
                <Button variant="ghost" size="sm">
                  کلکسیون تاییدشده
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی راکت پدل، اسکین، بتل‌پس، دسته یا فروشگاه..."
              startSlot={<Search className="h-4 w-4" />}
            />

            <div className="flex flex-wrap items-center gap-2">
              {[
                { value: 'ALL', label: 'همه کالاها' },
                { value: 'DIGITAL_IN_GAME', label: 'کالای دیجیتال و درون‌بازی' },
                { value: 'PHYSICAL_GEAR', label: 'تجهیزات ورزشی و گیمینگ' },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setProductType(item.value as 'ALL' | 'DIGITAL_IN_GAME' | 'PHYSICAL_GEAR')}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${productType === item.value
                      ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                      : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text'
                    }`}
                >
                  {item.label}
                </button>
              ))}

              <label className="ms-2 flex cursor-pointer items-center gap-1.5 text-xs text-hh-muted">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-hh-purple"
                />
                فقط موجود
              </label>

              <label className="ms-2 flex cursor-pointer items-center gap-1.5 text-xs text-hh-muted">
                <input
                  type="checkbox"
                  checked={discountedOnly}
                  onChange={(e) => setDiscountedOnly(e.target.checked)}
                  className="accent-hh-pink"
                />
                فقط تخفیف‌دار
              </label>
            </div>
          </div>
        </section>

        {/* Verified Stores Horizontal Rail */}
        {stores.length > 0 ? (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-hh-text">فروشگاه‌های معتبر امانی</h2>
              {selectedStoreId ? (
                <button
                  type="button"
                  onClick={() => setSelectedStoreId('')}
                  className="text-xs text-hh-purple hover:underline"
                >
                  حذف فیلتر فروشگاه
                </button>
              ) : null}
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {stores.map((store) => {
                const selected = selectedStoreId === store.id;
                return (
                  <Card
                    key={store.id}
                    className={`min-w-[210px] shrink-0 cursor-pointer p-3.5 transition ${selected ? 'border-hh-purple bg-hh-purple/10' : 'hover:border-hh-purple/50'
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedStoreId(selected ? '' : store.id)}
                      className="flex w-full flex-col gap-1.5 text-start"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-sm font-bold text-hh-text">
                          <Store className="h-4 w-4 text-hh-cyan" />
                          {store.name}
                        </span>
                        {store.verified ? (
                          <ShieldCheck className="h-4 w-4 text-hh-green" />
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-hh-muted">
                        <span className="hh-tabular flex items-center gap-1 text-hh-gold">
                          <Star className="h-3 w-3" />
                          {toPersianDigits(store.rating.toFixed(1))}
                        </span>
                        <span className="hh-tabular">
                          {toPersianDigits(store.totalOrdersCount)} سفارش موفق
                        </span>
                      </div>
                    </button>
                  </Card>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Products Grid */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-hh-text">کالاهای قابل خرید امانی</h2>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(products.length)} محصول
            </span>
          </div>

          {isLoading ? (
            <CardListSkeleton />
          ) : products.length === 0 ? (
            <EmptyState
              title="محصولی مطابق فیلترها پیدا نشد"
              description="عبارت جستجو را تغییر دهید یا فیلتر فروشگاه و موجودی را پاک کنید."
              actionLabel="پاک‌کردن فیلترها"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Link key={product.id} href={ROUTES.PRODUCT_DETAIL(product.slug)}>
                  <ImageCard
                    title={product.title}
                    subtitle={product.storeName}
                    imageUrl={product.coverImageUrl}
                    badge={
                      <Badge variant={product.productType === 'DIGITAL_IN_GAME' ? 'purple' : 'cyan'}>
                        {product.productType === 'DIGITAL_IN_GAME'
                          ? 'دیجیتال • امانت ۴۸ ساعته'
                          : 'فیزیکی • امانت ۴۸ ساعته'}
                      </Badge>
                    }
                    footer={
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="hh-tabular font-extrabold text-hh-gold">
                            {formatCurrencyIrr(product.effectivePriceIrr)}
                          </span>
                          <Badge variant={product.inStock ? 'green' : 'red'}>
                            {product.inStock ? 'موجود' : 'ناموجود'}
                          </Badge>
                        </div>
                        {product.discountPriceIrr && product.discountPriceIrr < product.priceIrr ? (
                          <span className="hh-tabular text-[11px] text-hh-muted line-through">
                            {formatCurrencyIrr(product.priceIrr)}
                          </span>
                        ) : null}
                        <p className="hh-tabular text-[10px] text-hh-muted">
                          {formatCurrencyIrr(product.effectivePriceIrr, { unit: 'IRR' })}
                        </p>
                      </div>
                    }
                  />
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                صفحه قبل
              </Button>
              <span className="hh-tabular text-xs text-hh-muted">
                صفحه {toPersianDigits(page + 1)} از {toPersianDigits(totalPages)}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                صفحه بعد
              </Button>
            </div>
          ) : null}
        </section>
      </div>
    </PlayerShell>
  );
}
