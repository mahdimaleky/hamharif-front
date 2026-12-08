'use client';

import { CheckCircle2, CreditCard, Monitor, Zap } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { OperatorShell } from '@/components/shells/OperatorShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useOperatorWalkInPage } from '@/hooks/pages/operator/useOperatorWalkInPage';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { PaymentMethodEnum } from '@/types';

const DURATION_PRESETS = [30, 60, 90, 120, 180] as const;

const PAYMENT_LABELS: Array<{ value: PaymentMethodEnum; label: string }> = [
  { value: 'POS', label: 'کارت‌خوان (POS)' },
  { value: 'CASH', label: 'نقدی باجه' },
  { value: 'WALLET', label: 'کیف پول هم‌حریف' },
];

/**
 * O02 & R03 — پذیرش سریع حضوری باجه و تبلت ۱۰۲۴px (گرید ۳ ستونه ایستگاه‌ها + فرم ۲ کلیکی پایین/کناری) (Thin View)
 */
export function OperatorWalkInView() {
  const {
    activeVenueId,
    activeVenue,
    resources,
    effectiveResourceId,
    setSelectedResourceId,
    selectedResource,
    durationMinutes,
    setDurationMinutes,
    quantity,
    setQuantity,
    playerCount,
    setPlayerCount,
    guestName,
    setGuestName,
    guestMobile,
    setGuestMobile,
    assignedUnitNumber,
    setAssignedUnitNumber,
    paymentMethod,
    setPaymentMethod,
    notes,
    setNotes,
    estimatedAmountIrr,
    receipt,
    clearReceipt,
    validationError,
    isLoading,
    isSubmitting,
    handleSubmitWalkIn,
  } = useOperatorWalkInPage();

  return (
    <OperatorShell
      title="پذیرش سریع حضوری"
      subtitle={
        activeVenue
          ? `ثبت آنی سانس و کسر ظرفیت آنلاین در ${activeVenue.venueName}`
          : 'انتخاب شعبه فعال از نوار بالا'
      }
    >
      {!activeVenueId ? (
        <EmptyState
          title="شعبه‌ای انتخاب نشده است"
          description="لطفاً از حساب کاربری دارای دسترسی اپراتور وارد شوید."
        />
      ) : isLoading ? (
        <CardListSkeleton />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Tablet 1024px 3-column Station Picker matching R03 */}
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                <Monitor className="h-5 w-5 text-hh-cyan" />
                گام ۱: انتخاب ایستگاه یا میز آزاد
              </h2>
              <Badge variant="cyan" className="hh-tabular">
                {toPersianDigits(resources.length)} ایستگاه فعال
              </Badge>
            </div>

            {resources.length === 0 ? (
              <EmptyState title="ایستگاه فعالی برای پذیرش وجود ندارد" />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {resources.map((res) => {
                  const selected = effectiveResourceId === res.id;
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setSelectedResourceId(res.id)}
                      className={`flex flex-col gap-1.5 rounded-[var(--radius-sm)] border p-4 text-start transition ${
                        selected
                          ? 'border-hh-purple bg-hh-purple/15 shadow-md'
                          : 'border-hh-border bg-hh-bg/40 hover:border-hh-purple/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-hh-text">{res.name}</span>
                        <Badge variant={selected ? 'purple' : 'green'}>
                          #{res.resourceNumber}
                        </Badge>
                      </div>
                      <span className="text-xs text-hh-muted">{res.equipmentType}</span>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="hh-tabular font-bold text-hh-gold">
                          {formatCurrencyIrr(res.baseHourlyRateIrr)} / ساعت
                        </span>
                        <span className="hh-tabular text-[11px] text-hh-cyan">
                          ظرفیت: {toPersianDigits(res.activeUnits)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Sticky / Lower Fast Walk-In Checkout Panel matching R03 */}
          <Card variant="raised" className="flex flex-col gap-4 p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
              <Zap className="h-5 w-5 text-hh-pink" />
              گام ۲: زمان، پرداخت و شروع سانس (۲ کلیکی)
            </h2>

            {receipt ? (
              <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-hh-green">
                    <CheckCircle2 className="h-4 w-4" />
                    پذیرش حضوری ثبت و سانس آغاز شد!
                  </span>
                  <Badge variant="cyan" className="hh-tabular">
                    {receipt.bookingNumber}
                  </Badge>
                </div>
                <p className="mt-2 text-hh-text">
                  ایستگاه: {receipt.resourceName} (#{receipt.resourceNumber})
                </p>
                <p className="hh-tabular text-hh-muted">
                  شروع: {formatJalaliDateTime(receipt.startedAt)} • پایان:{' '}
                  {formatJalaliDateTime(receipt.scheduledEndAt)}
                </p>
                <p className="hh-tabular mt-1 font-bold text-hh-gold">
                  مبلغ دریافتی: {formatCurrencyIrr(receipt.payableAmountIrr)} (
                  {formatCurrencyIrr(receipt.payableAmountIrr, { unit: 'IRR' })})
                </p>
                <Button size="sm" className="mt-3" onClick={clearReceipt}>
                  ثبت پذیرش بعدی
                </Button>
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-7">
                <div>
                  <p className="mb-1.5 text-xs font-bold text-hh-text">مدت سانس (دقیقه)</p>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMinutes(mins)}
                        className={`hh-tabular rounded-[var(--radius-sm)] border px-3.5 py-2 text-xs font-bold transition ${
                          durationMinutes === mins
                            ? 'border-hh-cyan bg-hh-cyan/15 text-hh-cyan'
                            : 'border-hh-border bg-hh-surface text-hh-muted'
                        }`}
                      >
                        {toPersianDigits(mins)} دقیقه
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="نام مهمان (اختیاری)"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="نام مشتری حضوری"
                  />
                  <Input
                    label="موبایل مهمان (اختیاری)"
                    value={guestMobile}
                    onChange={(e) => setGuestMobile(e.target.value)}
                    placeholder="۰۹۱۲..."
                  />
                  <Input
                    label="شماره دستگاه / میز"
                    value={assignedUnitNumber}
                    onChange={(e) => setAssignedUnitNumber(e.target.value)}
                    placeholder="مثلاً PC-04"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="تعداد سیستم/میز"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <Input
                    label="تعداد نفرات"
                    type="number"
                    min={1}
                    value={playerCount}
                    onChange={(e) => setPlayerCount(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <Input
                    label="یادداشت باجه"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="توضیحات اختیاری"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-4 lg:col-span-5">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-hh-text">
                    <CreditCard className="h-4 w-4 text-hh-purple" />
                    روش تسویه باجه
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENT_LABELS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setPaymentMethod(item.value)}
                        className={`rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-semibold ${
                          paymentMethod === item.value
                            ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                            : 'border-hh-border bg-hh-surface text-hh-muted'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-hh-border pt-3">
                  <div className="flex items-center justify-between text-xs text-hh-muted">
                    <span>ایستگاه انتخاب‌شده:</span>
                    <span className="font-bold text-hh-text">
                      {selectedResource?.name ?? 'انتخاب نشده'}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs text-hh-muted">مبلغ برآوردی سانس:</span>
                    <span className="hh-tabular text-lg font-extrabold text-hh-gold">
                      {formatCurrencyIrr(estimatedAmountIrr)}
                    </span>
                  </div>
                  <p className="hh-tabular text-end text-[11px] text-hh-muted">
                    {formatCurrencyIrr(estimatedAmountIrr, { unit: 'IRR' })}
                  </p>
                </div>

                {validationError ? (
                  <p className="text-xs font-bold text-hh-red">{validationError}</p>
                ) : null}

                <Button
                  fullWidth
                  isLoading={isSubmitting}
                  disabled={!effectiveResourceId}
                  onClick={() => void handleSubmitWalkIn()}
                >
                  ثبت پذیرش و شروع فوری سانس
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </OperatorShell>
  );
}

