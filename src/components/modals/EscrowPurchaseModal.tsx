'use client';

import { Lock, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useEscrowPurchaseModal } from '@/hooks/pages/modals/useEscrowPurchaseModal';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type { OrderDeliveryMethodEnum, ProductResponse } from '@/types';

const DELIVERY_LABELS: Record<OrderDeliveryMethodEnum, string> = {
  DIGITAL_DELIVERY: 'تحویل دیجیتال درون‌بازی',
  SHIPPING: 'ارسال پستی پیشتاز (کد ۲۴ رقمی)',
  VENUE_PICKUP: 'تحویل حضوری در مجموعه هم‌حریف',
};

export interface EscrowPurchaseModalProps {
  product: ProductResponse | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * X14 — شیت خرید امن با سپر امانت هم‌حریف (Thin View)
 */
export function EscrowPurchaseModal({ product, isOpen, onClose }: EscrowPurchaseModalProps) {
  const controller = useEscrowPurchaseModal(product, isOpen, onClose);

  if (!isOpen || !product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="خرید امن با امانت هم‌حریف"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="max-h-[90dvh] w-full max-w-lg overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-hh-cyan" />
            <h2 className="text-lg font-extrabold text-hh-text">خرید امن با سپر امانت</h2>
          </div>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        {controller.createdOrder ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-hh-green">سفارش پرداخت و در امانت قفل شد</span>
                <Badge variant="cyan">محفوظ در امانت</Badge>
              </div>
              <p className="hh-tabular mt-2 text-hh-text">
                شماره سفارش: {controller.createdOrder.orderNumber}
              </p>
              <p className="mt-1 text-hh-muted">
                مبلغ تا تایید نهایی تحویل توسط شما (یا پایان مهلت ۴۸ ساعته پس از ارسال) نزد هم‌حریف به صورت امانت باقی می‌ماند و پس از تایید، آیتم در کلکسیون تاییدشده شما ثبت می‌شود.
              </p>
            </div>
            <Button fullWidth onClick={controller.handleGoToOrders}>
              پیگیری سفارش در میز امانت
            </Button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            <div className="rounded-[var(--radius-sm)] border border-hh-cyan/30 bg-hh-cyan/5 p-3 text-xs leading-6 text-hh-muted">
              <div className="flex items-center gap-1.5 font-bold text-hh-cyan">
                <Lock className="h-4 w-4" />
                تضمین امانت هم‌حریف (Escrow)
              </div>
              وجه شما مستقیماً در حساب امانی قفل می‌شود و تنها پس از تایید دریافت یا اتمام تایمر ۴۸ ساعته پس از ارسال به فروشنده آزاد می‌گردد.
            </div>

            <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs">
              <div>
                <p className="font-bold text-hh-text">{product.title}</p>
                <p className="text-hh-muted">فروشگاه: {product.storeName}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => controller.setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </Button>
                <span className="hh-tabular w-7 text-center font-bold text-hh-text">
                  {toPersianDigits(controller.quantity)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    controller.setQuantity((q) => Math.min(product.stockQuantity, q + 1))
                  }
                >
                  +
                </Button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold text-hh-text">روش تحویل</p>
              <div className="flex flex-wrap gap-2">
                {controller.availableMethods.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => controller.setDeliveryMethod(method)}
                    className={`rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-semibold transition ${
                      controller.deliveryMethod === method
                        ? 'border-hh-purple bg-hh-purple/15 text-hh-text'
                        : 'border-hh-border bg-hh-surface text-hh-muted'
                    }`}
                  >
                    <Truck className="me-1 inline h-3.5 w-3.5" />
                    {DELIVERY_LABELS[method]}
                  </button>
                ))}
              </div>
            </div>

            {controller.deliveryMethod === 'DIGITAL_DELIVERY' ? (
              <div className="flex flex-col gap-2.5">
                {product.digitalBuyerRequirements ? (
                  <p className="text-[11px] text-hh-gold">{product.digitalBuyerRequirements}</p>
                ) : null}
                <Input
                  label="شناسه درون‌بازی (UID)"
                  value={controller.buyerInGameUid}
                  onChange={(e) => controller.setBuyerInGameUid(e.target.value)}
                  placeholder="مثلاً 6842190441"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    label="تگ / نام کاربری بازی"
                    value={controller.buyerInGameTag}
                    onChange={(e) => controller.setBuyerInGameTag(e.target.value)}
                    placeholder="Player#IR"
                  />
                  <Input
                    label="ریجن اکانت (اختیاری)"
                    value={controller.buyerInGameRegion}
                    onChange={(e) => controller.setBuyerInGameRegion(e.target.value)}
                    placeholder="Global / EU / TR"
                  />
                </div>
              </div>
            ) : null}

            {controller.deliveryMethod === 'SHIPPING' ? (
              <Input
                label="نشانی کامل پستی و کد پستی"
                value={controller.shippingAddress}
                onChange={(e) => controller.setShippingAddress(e.target.value)}
                placeholder="استان، شهر، خیابان، پلاک، واحد و کد پستی ۱۰ رقمی"
              />
            ) : null}

            <Input
              label="توضیح تکمیلی برای فروشنده (اختیاری)"
              value={controller.notes}
              onChange={(e) => controller.setNotes(e.target.value)}
              placeholder="ساعت ترجیحی تحویل یا توضیحات اضافه"
            />

            <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-hh-muted">مبلغ کل سفارش:</span>
                <span className="hh-tabular text-base font-extrabold text-hh-gold">
                  {formatCurrencyIrr(controller.totalIrr)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-hh-muted">
                <span>معادل ریالی (IRR):</span>
                <span className="hh-tabular">{formatCurrencyIrr(controller.totalIrr, { unit: 'IRR' })}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-hh-border/70 pt-2">
                <span className="text-hh-muted">موجودی کیف پول شما:</span>
                <span
                  className={`hh-tabular font-bold ${
                    controller.hasSufficientBalance ? 'text-hh-green' : 'text-hh-red'
                  }`}
                >
                  {formatCurrencyIrr(controller.walletBalanceIrr)}
                </span>
              </div>
            </div>

            {controller.validationError ? (
              <p className="text-xs font-medium text-hh-red">{controller.validationError}</p>
            ) : null}

            {!controller.hasSufficientBalance ? (
              <Link href={ROUTES.WALLET}>
                <Button fullWidth variant="secondary">
                  شارژ کیف پول (موجودی کافی نیست)
                </Button>
              </Link>
            ) : (
              <Button
                fullWidth
                isLoading={controller.isPending}
                onClick={() => void controller.handleSubmitAndPay()}
              >
                پرداخت اتمیک و ورود وجه به امانت
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
