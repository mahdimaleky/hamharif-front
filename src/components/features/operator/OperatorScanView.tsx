'use client';

import { Camera, CheckCircle2, QrCode, StopCircle, Ticket } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { OperatorShell } from '@/components/shells/OperatorShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  type OperatorScanMode,
  useOperatorScanPage,
} from '@/hooks/pages/operator/useOperatorScanPage';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

const SCAN_MODES: Array<{ value: OperatorScanMode; label: string }> = [
  { value: 'BOOKING', label: 'اسکن رزرو سانس (گیت باجه)' },
  { value: 'EVENT_GATE', label: 'بلیت تماشاگران رویداد' },
  { value: 'LOYALTY_VOUCHER', label: 'ابطال بن جایزه / تخفیف' },
];

/**
 * O03 — اسکنر یکپارچه QR ورود رزرو، گیت رویداد و ابطال بن وفاداری (Thin View)
 */
export function OperatorScanView() {
  const {
    activeVenueId,
    activeVenue,
    mode,
    setMode,
    codeInput,
    setCodeInput,
    assignedUnitNumber,
    setAssignedUnitNumber,
    isCameraActive,
    cameraError,
    startCamera,
    stopCamera,
    handleManualSubmit,
    isPending,
    bookingReceipt,
    eventReceipt,
    voucherReceipt,
    scanError,
  } = useOperatorScanPage();

  return (
    <OperatorShell
      title="اسکنر یکپارچه ورود"
      subtitle={
        activeVenue
          ? `احراز ورود در باجه ${activeVenue.venueName}`
          : 'انتخاب شعبه از نوار بالا'
      }
    >
      {!activeVenueId ? (
        <EmptyState
          title="شعبه‌ای انتخاب نشده است"
          description="برای بررسی بلیت و رزروها ابتدا باید شعبه فعال از حساب اپراتور انتخاب شود."
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            {SCAN_MODES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setMode(item.value)}
                className={`rounded-[var(--radius-sm)] border px-4 py-2 text-xs font-bold transition ${mode === item.value
                    ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                    : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Camera + Manual Scanner Input */}
            <Card className="flex flex-col gap-4 p-5 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <QrCode className="h-5 w-5 text-hh-cyan" />
                  اسکن دوربین یا ورود دستی کد
                </h2>
                {isCameraActive ? (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void stopCamera()}
                    startIcon={<StopCircle className="h-4 w-4" />}
                  >
                    توقف دوربین
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void startCamera()}
                    startIcon={<Camera className="h-4 w-4" />}
                  >
                    روشن‌کردن دوربین
                  </Button>
                )}
              </div>

              <div
                id="operator-qr-reader"
                className={`overflow-hidden rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/70 ${isCameraActive ? 'min-h-60' : 'hidden'
                  }`}
              />

              {cameraError ? (
                <p className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 p-3 text-xs text-hh-gold">
                  {cameraError}
                </p>
              ) : null}

              <Input
                label={
                  mode === 'BOOKING'
                    ? 'کد QR یا شماره رزرو (مثلاً BK-...)'
                    : mode === 'EVENT_GATE'
                      ? 'رشته QR بلیت رویداد'
                      : 'کد بن تخفیف یا جایزه وفاداری'
                }
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="رشته QR اسکن‌شده یا کد رزرو را وارد کنید"
              />

              {mode === 'BOOKING' ? (
                <Input
                  label="شماره ایستگاه / دستگاه تخصیص‌داده‌شده (اختیاری)"
                  value={assignedUnitNumber}
                  onChange={(e) => setAssignedUnitNumber(e.target.value)}
                  placeholder="مثلاً PS5-02"
                />
              ) : null}

              <Button
                fullWidth
                isLoading={isPending}
                disabled={!codeInput.trim()}
                onClick={handleManualSubmit}
              >
                بررسی و ثبت ورود / ابطال
              </Button>
            </Card>

            {/* Verification Receipt */}
            <Card className="flex flex-col justify-center gap-4 p-5 lg:col-span-6">
              <h2 className="text-base font-bold text-hh-text">نتیجه اعتبارسنجی</h2>

              {bookingReceipt ? (
                <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-extrabold text-hh-green">
                      <CheckCircle2 className="h-4 w-4" />
                      ورود رزرو با موفقیت ثبت شد
                    </span>
                    <Badge variant="cyan" className="hh-tabular">
                      {bookingReceipt.bookingNumber}
                    </Badge>
                  </div>
                  <p className="mt-2 font-bold text-hh-text">
                    بازیکن: {bookingReceipt.gamerName}
                  </p>
                  <p className="text-hh-muted">
                    ایستگاه: {bookingReceipt.resourceName} ({bookingReceipt.resourceNumber})
                  </p>
                  <p className="hh-tabular text-hh-muted">
                    زمان ورود: {formatJalaliDateTime(bookingReceipt.checkedInAt)}
                  </p>
                  {bookingReceipt.late ? (
                    <Badge variant="gold" className="hh-tabular mt-2">
                      تاخیر: {toPersianDigits(bookingReceipt.lateMinutes)} دقیقه
                    </Badge>
                  ) : null}
                </div>
              ) : eventReceipt ? (
                <div
                  className={`rounded-[var(--radius-sm)] border p-4 text-xs leading-6 ${eventReceipt.valid
                      ? 'border-hh-green/40 bg-hh-green/10'
                      : 'border-hh-red/40 bg-hh-red/10'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-hh-text">
                      {eventReceipt.valid ? 'بلیت رویداد معتبر و تایید شد' : 'بلیت نامعتبر'}
                    </span>
                    <Badge variant={eventReceipt.valid ? 'green' : 'red'}>
                      {eventReceipt.ticketCode || 'EVENT'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-hh-muted">{eventReceipt.message}</p>
                  {eventReceipt.holderDisplayName ? (
                    <p className="mt-1 font-bold text-hh-text">
                      تماشاگر: {eventReceipt.holderDisplayName} — جایگاه: {eventReceipt.tierName}
                    </p>
                  ) : null}
                </div>
              ) : voucherReceipt ? (
                <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-hh-green">
                    <Ticket className="h-4 w-4" />
                    بن جایزه / تخفیف با موفقیت ابطال شد
                  </div>
                  <p className="mt-2 font-bold text-hh-text">{voucherReceipt.rewardTitle}</p>
                  <p className="hh-tabular text-hh-cyan">کد بن: {voucherReceipt.voucherCode}</p>
                </div>
              ) : scanError ? (
                <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-4 text-xs leading-6 text-hh-red">
                  <p className="font-extrabold">اعتبارسنجی یا پذیرش ناموفق بود</p>
                  <p className="mt-1 text-hh-text">{scanError}</p>
                </div>
              ) : (
                <EmptyState
                  title="آماده اسکن کد"
                  description="با دوربین موبایل/تبلت اسکن کنید یا کد رزرو / بن را در فرم سمت راست وارد نمایید."
                />
              )}
            </Card>
          </div>
        </div>
      )}
    </OperatorShell>
  );
}

