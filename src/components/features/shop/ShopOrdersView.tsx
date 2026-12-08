'use client';

import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Lock,
  Package,
  Truck,
} from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import {
  STORE_ORDER_STATUS_META,
  useShopOrdersPage,
} from '@/hooks/pages/shop/useShopOrdersPage';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * M26 — سفارش‌های امانی خریدار، تایمر ۴۸ ساعته، تیکت اختلاف STORE_DISPUTE و اتصال به کلکسیون M27 (Thin View)
 */
export function ShopOrdersView() {
  const {
    page,
    setPage,
    totalPages,
    orders,
    isLoading,
    isEscrowActive,
    getAutoConfirmCountdown,
    payPending,
    confirmPending,
    disputePending,
    disputingOrderId,
    disputeReason,
    setDisputeReason,
    handlePayOrder,
    handleConfirmDelivery,
    openDispute,
    closeDispute,
    submitDispute,
  } = useShopOrdersPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="cyan">سفارش‌های امانی من</Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
              پیگیری سفارش‌ها و آزادسازی وجه امانی
            </h1>
            <p className="mt-1 text-xs text-hh-muted">
              پس از تحویل کالا تا ۴۸ ساعت فرصت دارید دریافت را تایید کنید یا درخواست بررسی اختلاف ثبت نمایید.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={ROUTES.SHOP}>
              <Button variant="secondary" size="sm">
                بازگشت به فروشگاه
              </Button>
            </Link>
            <Link href={`${ROUTES.PROFILE}/collection`}>
              <Button variant="ghost" size="sm" startIcon={<Award className="h-4 w-4" />}>
                کلکسیون تاییدشده
              </Button>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <CardListSkeleton />
        ) : orders.length === 0 ? (
          <EmptyState
            title="هنوز سفارش امانی ثبت نکرده‌اید"
            description="از فروشگاه هم‌حریف خرید خود را با حفاظت کامل حساب امانی انجام دهید."
            actionLabel="مشاهده محصولات فروشگاه"
            onAction={() => {
              window.location.href = ROUTES.SHOP;
            }}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => {
              const statusMeta = STORE_ORDER_STATUS_META[order.status];
              const escrowActive = isEscrowActive(order);
              const countdown =
                order.status === 'DELIVERED'
                  ? getAutoConfirmCountdown(order.autoCompleteAt)
                  : null;

              return (
                <Card key={order.id} className="flex flex-col gap-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hh-border pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="hh-tabular text-sm font-extrabold text-hh-text">
                          سفارش {order.orderNumber}
                        </span>
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                        {escrowActive ? (
                          <Badge variant="cyan">
                            <Lock className="me-1 inline h-3 w-3" />
                            محفوظ در امانت
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-hh-muted">
                        فروشگاه: {order.storeName} •{' '}
                        <span className="hh-tabular">{formatJalaliDateTime(order.createdAt)}</span>
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="hh-tabular text-base font-extrabold text-hh-gold">
                        {formatCurrencyIrr(order.totalAmountIrr)}
                      </p>
                      <p className="hh-tabular text-[11px] text-hh-muted">
                        {formatCurrencyIrr(order.totalAmountIrr, { unit: 'IRR' })}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="flex flex-col gap-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/50 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-hh-purple" />
                          <span className="font-semibold text-hh-text">{item.productTitle}</span>
                          <span className="hh-tabular text-hh-muted">
                            × {toPersianDigits(item.quantity)}
                          </span>
                        </div>
                        <span className="hh-tabular text-hh-text">
                          {formatCurrencyIrr(item.totalPriceIrr)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Shipping / Digital Delivery Proof */}
                  {order.shippingTrackingCode || order.deliveryNotes || order.deliveryProofUrl ? (
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface/80 p-3 text-xs leading-6">
                      {order.shippingTrackingCode ? (
                        <p className="hh-tabular flex items-center gap-1.5 text-hh-cyan">
                          <Truck className="h-4 w-4" />
                          کد رهگیری پستی: {order.shippingTrackingCode}
                        </p>
                      ) : null}
                      {order.deliveryNotes ? (
                        <p className="text-hh-muted">یادداشت تحویل فروشنده: {order.deliveryNotes}</p>
                      ) : null}
                      {order.deliveryProofUrl ? (
                        <a
                          href={order.deliveryProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-hh-purple underline"
                        >
                          مشاهده مدرک تحویل بارگذاری‌شده
                        </a>
                      ) : null}
                    </div>
                  ) : null}

                  {/* 48h Auto-Confirm Countdown */}
                  {countdown ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 px-4 py-3 text-xs">
                      <span className="flex items-center gap-1.5 font-bold text-hh-gold">
                        <Clock className="h-4 w-4" />
                        مهلت ۴۸ ساعته تایید خودکار تحویل و آزادسازی وجه امانی:
                      </span>
                      <span className="hh-tabular text-sm font-extrabold text-hh-gold">
                        {countdown.formatted}
                      </span>
                    </div>
                  ) : null}

                  {/* Completed Collection Confirmation */}
                  {order.status === 'COMPLETED' ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 px-4 py-2.5 text-xs text-hh-green">
                      <span className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="h-4 w-4" />
                        تحویل تایید شد و آیتم‌های سفارش به صورت خودکار وارد کلکسیون تاییدشده شما شد.
                      </span>
                      <Link
                        href={`${ROUTES.PROFILE}/collection`}
                        className="font-bold underline"
                      >
                        مشاهده در کلکسیون
                      </Link>
                    </div>
                  ) : null}

                  {/* Dispute Info */}
                  {order.status === 'DISPUTED' ? (
                    <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-3 text-xs text-hh-red">
                      <p className="font-bold">
                        پرونده اختلاف باز — وجه همچنان در حساب امانی مسدود است
                      </p>
                      {order.disputeReason ? <p className="mt-1">علت: {order.disputeReason}</p> : null}
                      {order.disputeTicketId ? (
                        <Link href={ROUTES.SUPPORT} className="mt-1 inline-block underline">
                          پیگیری در مرکز پشتیبانی
                        </Link>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Actions */}
                  {disputingOrderId === order.id ? (
                    <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-bg/70 p-3.5">
                      <Input
                        label="شرح مشکل یا مغایرت کالا برای داوری ادمین"
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        placeholder="مثلاً آیتم به اکانت واریز نشده یا کالا مغایرت دارد..."
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={disputePending}
                          disabled={disputeReason.trim().length < 5}
                          onClick={() => void submitDispute()}
                        >
                          ثبت نهایی اختلاف و توقف آزادسازی
                        </Button>
                        <Button variant="ghost" size="sm" onClick={closeDispute}>
                          انصراف
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {order.status === 'PENDING_PAYMENT' ? (
                        <Button
                          size="sm"
                          isLoading={payPending}
                          onClick={() => void handlePayOrder(order.id)}
                        >
                          پرداخت از کیف پول و ورود به امانت
                        </Button>
                      ) : null}

                      {order.status === 'DELIVERED' || order.status === 'PAID' || order.status === 'PROCESSING' ? (
                        <>
                          <Button
                            size="sm"
                            isLoading={confirmPending}
                            onClick={() => void handleConfirmDelivery(order.id)}
                            startIcon={<CheckCircle2 className="h-4 w-4" />}
                          >
                            تایید تحویل و ثبت در کلکسیون
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => openDispute(order.id)}
                            startIcon={<AlertTriangle className="h-4 w-4" />}
                          >
                            ثبت گزارش اختلاف سفارش
                          </Button>
                        </>
                      ) : null}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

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
    </PlayerShell>
  );
}
