'use client';

import { Archive, PackagePlus, ShieldCheck, Store } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useSellerOverviewPage } from '@/hooks/pages/seller/useSellerOverviewPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type {
  DigitalProductCategoryEnum,
  ProductTypeEnum,
  StoreCategoryEnum,
} from '@/types';

import { SELLER_CONSOLE_NAV } from './seller-nav';

/**
 * S01–S02 — پنل فروشنده فروشگاه: ثبت فروشگاه و مدیریت کاتالوگ کالاها (Thin View)
 */
export function SellerOverviewView() {
  const {
    store,
    products,
    games,
    isLoading,
    storeName,
    setStoreName,
    storeCategory,
    setStoreCategory,
    storeDescription,
    setStoreDescription,
    storePhone,
    setStorePhone,
    storeAddress,
    setStoreAddress,
    registerPending,
    handleRegisterStore,
    prodTitle,
    setProdTitle,
    prodType,
    setProdType,
    digitalCategory,
    setDigitalCategory,
    prodGameId,
    setProdGameId,
    prodPriceToman,
    setProdPriceToman,
    prodPriceIrrPreview,
    prodDiscountToman,
    setProdDiscountToman,
    prodStock,
    setProdStock,
    prodRequirements,
    setProdRequirements,
    allowShipping,
    setAllowShipping,
    allowVenuePickup,
    setAllowVenuePickup,
    createProductPending,
    handleCreateProduct,
    handleToggleProductStatus,
    handleArchiveProduct,
    editStoreName,
    setEditStoreName,
    editStorePhone,
    setEditStorePhone,
    editStoreAddress,
    setEditStoreAddress,
    updateStorePending,
    handleUpdateStore,
    editingProductId,
    setEditingProductId,
    editProductPriceToman,
    setEditProductPriceToman,
    editProductStock,
    setEditProductStock,
    handleSaveProductEdit,
  } = useSellerOverviewPage();

  return (
    <ConsoleShell
      consoleTitle="پنل فروشنده فروشگاه"
      roleHeaderLabel="فروشنده فروشگاه"
      pageTitle="مدیریت فروشگاه و کاتالوگ کالاها"
      pageSubtitle="ایجاد و مدیریت فروشگاه امانی هم‌حریف، درج کالاهای دیجیتال و تجهیزات ورزشی"
      navItems={SELLER_CONSOLE_NAV}
      kpiStrip={
        store ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard label="وضعیت فروشگاه" value={translateStatus(store.status)} tone="green" />
            <KpiCard
              label="تعداد محصولات"
              value={toPersianDigits(products.length)}
              tone="cyan"
            />
            <KpiCard
              label="کل سفارش‌های ثبت‌شده"
              value={toPersianDigits(store.totalOrdersCount)}
              tone="purple"
            />
            <KpiCard
              label="امتیاز مشتریان"
              value={toPersianDigits(store.rating.toFixed(1))}
              tone="gold"
            />
          </div>
        ) : null
      }
    >
      {isLoading ? (
        <CardListSkeleton />
      ) : !store ? (
        <Card className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-hh-cyan" />
            <h2 className="text-lg font-extrabold text-hh-text">ثبت فروشگاه جدید</h2>
          </div>
          <p className="text-xs leading-6 text-hh-muted">
            برای فروش کالاهای دیجیتال و تجهیزات در بازارچه امانی هم‌حریف، مشخصات فروشگاه خود را ثبت کنید تا پس از تایید ادمین فعال شود.
          </p>
          <Input
            label="نام فروشگاه"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="مثلاً آلفا شاپ گیمینگ"
          />
          <div>
            <label className="mb-1.5 block text-xs text-hh-muted">نوع فعالیت فروشگاه</label>
            <select
              value={storeCategory}
              onChange={(e) => setStoreCategory(e.target.value as StoreCategoryEnum)}
              className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
            >
              <option value="DIGITAL_GAMING">کالای دیجیتال و درون‌بازی</option>
              <option value="SPORTS_GEAR">تجهیزات ورزشی و گیمینگ فیزیکی</option>
              <option value="HYBRID">ترکیبی (دیجیتال و فیزیکی)</option>
            </select>
          </div>
          <Input
            label="شماره تماس"
            value={storePhone}
            onChange={(e) => setStorePhone(e.target.value)}
            placeholder="۰۹۱۲..."
          />
          <Input
            label="نشانی"
            value={storeAddress}
            onChange={(e) => setStoreAddress(e.target.value)}
            placeholder="شهر، خیابان..."
          />
          <Input
            label="توضیحات فروشگاه"
            value={storeDescription}
            onChange={(e) => setStoreDescription(e.target.value)}
            placeholder="تخصص در تامین آیتم‌های فیفا، پدل و کنسول"
          />
          <Button isLoading={registerPending} onClick={() => void handleRegisterStore()}>
            ارسال درخواست ایجاد فروشگاه
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <Store className="h-5 w-5 text-hh-cyan" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-hh-text">{store.name}</span>
                  {store.verified ? (
                    <Badge variant="green">
                      <ShieldCheck className="me-1 inline h-3.5 w-3.5" />
                      تاییدشده
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-hh-muted">اسلاگ: {store.slug} • دسته: {store.storeCategory}</p>
              </div>
            </div>
            <Badge variant={store.status === 'ACTIVE' ? 'green' : 'gold'}>
              {translateStatus(store.status)}
            </Badge>
          </Card>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Create Product Form */}
            <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                <PackagePlus className="h-4 w-4 text-hh-purple" />
                افزودن محصول جدید
              </h2>
              <Input
                label="عنوان محصول"
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                placeholder="مثلاً راکت پدل کربنی یا بتل‌پس فصل جدید"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-hh-muted">نوع کالا</label>
                  <select
                    value={prodType}
                    onChange={(e) => setProdType(e.target.value as ProductTypeEnum)}
                    className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                  >
                    <option value="DIGITAL_IN_GAME">دیجیتال درون‌بازی</option>
                    <option value="PHYSICAL_GEAR">تجهیزات فیزیکی</option>
                  </select>
                </div>
                {prodType === 'DIGITAL_IN_GAME' ? (
                  <div>
                    <label className="mb-1 block text-xs text-hh-muted">دسته دیجیتال</label>
                    <select
                      value={digitalCategory}
                      onChange={(e) =>
                        setDigitalCategory(e.target.value as DigitalProductCategoryEnum)
                      }
                      className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                    >
                      <option value="IN_GAME_CURRENCY">ارز و کوین بازی</option>
                      <option value="BATTLE_PASS">بتل‌پس</option>
                      <option value="SKIN">اسکین و آیتم</option>
                      <option value="DIGITAL_VOUCHER">گیفت‌کارت</option>
                      <option value="GAME_ACCOUNT">اکانت بازی</option>
                    </select>
                  </div>
                ) : (
                  <Input
                    label="موجودی انبار"
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                  />
                )}
              </div>

              <select
                value={prodGameId}
                onChange={(e) => setProdGameId(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="">ارتباط با بازی خاص (اختیاری)</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.titleFa || g.title}
                  </option>
                ))}
              </select>

              <div>
                <Input
                  label="قیمت اصلی (تومان)"
                  type="number"
                  value={prodPriceToman}
                  onChange={(e) => setProdPriceToman(e.target.value)}
                />
                <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                  معادل ارسالی به API: {formatCurrencyIrr(prodPriceIrrPreview, { unit: 'IRR' })}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="قیمت با تخفیف (تومان - اختیاری)"
                  type="number"
                  value={prodDiscountToman}
                  onChange={(e) => setProdDiscountToman(e.target.value)}
                />
                {prodType === 'DIGITAL_IN_GAME' ? (
                  <Input
                    label="تعداد موجودی"
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                  />
                ) : null}
              </div>

              {prodType === 'DIGITAL_IN_GAME' ? (
                <Input
                  label="اطلاعات مورد نیاز از خریدار"
                  value={prodRequirements}
                  onChange={(e) => setProdRequirements(e.target.value)}
                  placeholder="مثلاً UID و ریجن اکانت الزامی است"
                />
              ) : (
                <div className="flex gap-4 text-xs text-hh-text">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={allowShipping}
                      onChange={(e) => setAllowShipping(e.target.checked)}
                    />
                    ارسال پستی پیشتاز
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={allowVenuePickup}
                      onChange={(e) => setAllowVenuePickup(e.target.checked)}
                    />
                    تحویل حضوری در سالن
                  </label>
                </div>
              )}

              <Button isLoading={createProductPending} onClick={() => void handleCreateProduct()}>
                انتشار کالا در فروشگاه
              </Button>
            </Card>

            {/* Products Catalog */}
            <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
              <h2 className="text-base font-extrabold text-hh-text">محصولات ثبت‌شده فروشگاه</h2>
              {products.length === 0 ? (
                <EmptyState title="محصولی ثبت نشده است" />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-hh-text">{p.title}</span>
                          <Badge variant={p.status === 'ACTIVE' ? 'green' : 'gold'}>
                            {translateStatus(p.status)}
                          </Badge>
                        </div>
                        <p className="hh-tabular mt-1 text-hh-gold">
                          {formatCurrencyIrr(p.effectivePriceIrr)} (
                          {formatCurrencyIrr(p.effectivePriceIrr, { unit: 'IRR' })})
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingProductId(editingProductId === p.id ? null : p.id);
                            setEditProductPriceToman(String(Math.round(p.priceIrr / 10)));
                            setEditProductStock('10');
                          }}
                        >
                          ویرایش قیمت/موجودی
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            handleToggleProductStatus(
                              p.id,
                              p.status === 'ACTIVE' ? 'OUT_OF_STOCK' : 'ACTIVE',
                            )
                          }
                        >
                          {p.status === 'ACTIVE' ? 'ناموجودکردن' : 'فعال‌سازی'}
                        </Button>
                        <button
                          type="button"
                          aria-label="بایگانی محصول"
                          onClick={() => handleArchiveProduct(p.id)}
                          className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      </div>
                      {editingProductId === p.id ? (
                        <div className="mt-2 flex w-full flex-wrap items-end gap-2 border-t border-hh-border pt-2">
                          <Input
                            label="قیمت جدید (تومان)"
                            type="number"
                            value={editProductPriceToman}
                            onChange={(e) => setEditProductPriceToman(e.target.value)}
                            className="w-36"
                          />
                          <Input
                            label="موجودی"
                            type="number"
                            value={editProductStock}
                            onChange={(e) => setEditProductStock(e.target.value)}
                            className="w-24"
                          />
                          <Button size="sm" onClick={handleSaveProductEdit}>
                            ذخیره
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Update Store Profile (S01) */}
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base font-bold text-hh-text">ویرایش مشخصات فروشگاه</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="نام جدید فروشگاه (اختیاری)"
                value={editStoreName}
                onChange={(e) => setEditStoreName(e.target.value)}
                placeholder={store.name}
              />
              <Input
                label="تلفن تماس (اختیاری)"
                value={editStorePhone}
                onChange={(e) => setEditStorePhone(e.target.value)}
                placeholder={store.phone || '۰۹۱۲...'}
              />
              <Input
                label="نشانی فروشگاه (اختیاری)"
                value={editStoreAddress}
                onChange={(e) => setEditStoreAddress(e.target.value)}
                placeholder={store.address || 'نشانی...'}
              />
            </div>
            <Button size="sm" isLoading={updateStorePending} onClick={handleUpdateStore}>
              ذخیره مشخصات فروشگاه
            </Button>
          </Card>
        </div>
      )}
    </ConsoleShell>
  );
}

