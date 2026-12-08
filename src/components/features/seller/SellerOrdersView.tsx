'use client';

import { CheckCircle2, Lock, PackageCheck, Truck } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useSellerOrdersPage } from '@/hooks/pages/seller/useSellerOrdersPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

import { SELLER_CONSOLE_NAV } from './seller-nav';

/**
 * S03 — میز سفارش و تحویل امانی فروشنده با ثبت کد ۲۴ رقمی رهگیری پستی (Thin View)
 */
export function SellerOrdersView() {
  const {
    page,
    setPage,
    totalPages,
    orders,
    isLoading,
    fulfillingOrderId,
    shippingTrackingCode,
    setShippingTrackingCode,
    deliveryNotes,
    setDeliveryNotes,
    fulfillPending,
    openFulfill,
    closeFulfill,
    handleFulfillOrder,
  } = useSellerOrdersPage();

  return (
    <ConsoleShell
      consoleTitle="پنل فروشنده فروشگاه"
      roleHeaderLabel="فروشنده فروشگاه"
      pageTitle="میز سفارش‌ها و تحویل امانی"
      pageSubtitle="ارسال مرسولات با کد پیگیری ۲۴ رقمی یا تحویل دیجیتال و آغاز مهلت ۴۸ ساعته تایید خریدار"
      navItems={SELLER_CONSOLE_NAV}
    >
      {isLoading ? (
        <CardListSkeleton />
      ) : orders.length === 0 ? (
        <EmptyState
          title="سفارشی در میز فروشنده ثبت نشده"
          description="به محض پرداخت خریدار و قفل شدن مبلغ در حساب امانی، سفارش‌ها اینجا نمایش داده می‌شوند."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col gap-3 p-5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hh-border pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="hh-tabular text-sm font-extrabold text-hh-text">
                      سفارش {order.orderNumber}
                    </span>
                    <Badge variant={order.status === 'COMPLETED' ? 'green' : 'cyan'}>
                      {translateStatus(order.status)}
                    </Badge>
                    {order.status === 'PAID' || order.status === 'DELIVERED' ? (
                      <Badge variant="gold">
                        <Lock className="me-1 inline h-3 w-3" />
                        امانی تا تایید خریدار
                      </Badge>
                    ) : null}
                  </div>
                  <p className="hh-tabular mt-1 text-hh-muted">
                    {formatJalaliDateTime(order.createdAt)} • روش تحویل: {order.deliveryMethod}
                  </p>
                </div>
                <div className="text-end">
                  <p className="hh-tabular text-sm font-extrabold text-hh-green">
                    سهم خالص شما: {formatCurrencyIrr(order.merchantNetShareIrr, { unit: 'IRR' })}
                  </p>
                  <p className="hh-tabular text-[11px] text-hh-muted">
                    کل پرداخت خریدار: {formatCurrencyIrr(order.totalAmountIrr, { unit: 'IRR' })}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-hh-text">
                {order.buyerInGameUid ? (
                  <span className="rounded-lg border border-hh-border bg-hh-bg/60 px-2.5 py-1">
                    UID خریدار: {order.buyerInGameUid}
                  </span>
                ) : null}
                {order.buyerInGameTag ? (
                  <span className="rounded-lg border border-hh-border bg-hh-bg/60 px-2.5 py-1">
                    تگ: {order.buyerInGameTag}
                  </span>
                ) : null}
                {order.shippingAddress ? (
                  <span className="rounded-lg border border-hh-border bg-hh-bg/60 px-2.5 py-1">
                    نشانی ارسال: {order.shippingAddress}
                  </span>
                ) : null}
              </div>

              {order.shippingTrackingCode ? (
                <p className="hh-tabular flex items-center gap-1.5 text-hh-cyan">
                  <Truck className="h-4 w-4" />
                  کد رهگیری ثبت‌شده: {order.shippingTrackingCode}
                </p>
              ) : null}

              {fulfillingOrderId === order.id ? (
                <div className="flex flex-col gap-3 rounded-[var(--radius-sm)] border border-hh-purple/40 bg-hh-bg/70 p-4">
                  {order.deliveryMethod === 'SHIPPING' ? (
                    <Input
                      label="کد رهگیری ۲۴ رقمی مرسوله پستی پیشتاز"
                      value={shippingTrackingCode}
                      onChange={(e) => setShippingTrackingCode(e.target.value)}
                      placeholder="۲۴ رقم کد مرسوله پست"
                    />
                  ) : null}
                  <Input
                    label="گزارش یا رسید تحویل"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="مثلاً به اکانت خریدار واریز شد / به پست تحویل گردید"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      isLoading={fulfillPending}
                      onClick={() => void handleFulfillOrder()}
                      startIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      ثبت تحویل و شروع تایمر ۴۸ ساعته
                    </Button>
                    <Button size="sm" variant="ghost" onClick={closeFulfill}>
                      انصراف
                    </Button>
                  </div>
                </div>
              ) : order.status === 'PAID' || order.status === 'PROCESSING' ? (
                <div>
                  <Button
                    size="sm"
                    onClick={() => openFulfill(order.id)}
                    startIcon={<PackageCheck className="h-4 w-4" />}
                  >
                    ثبت ارسال / تحویل سفارش
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2">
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
        </div>
      )}
    </ConsoleShell>
  );
}

