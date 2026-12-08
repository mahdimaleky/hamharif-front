'use client';

import { Calendar, MapPin, Ticket } from 'lucide-react';

import { QrCard } from '@/components/shared/QrCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useEventTicketQrModal } from '@/hooks/pages/modals/useEventTicketQrModal';
import { formatCurrencyIrr, formatJalaliDateTime } from '@/lib/utils';

export interface EventTicketQrModalProps {
  ticketId: string | null;
  onClose: () => void;
}

/**
 * X20 — مودال بلیت تماشاگران و همتایابی با QR پویا (Thin View)
 */
export function EventTicketQrModal({ ticketId, onClose }: EventTicketQrModalProps) {
  const { isOpen, pass, isLoading, isError, closeModal } = useEventTicketQrModal(ticketId, onClose);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="بلیت ورود رویداد"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-hh-pink" />
            <h2 className="text-lg font-extrabold text-hh-text">بلیت دیجیتال ورود رویداد</h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : isError || !pass ? (
            <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-4 text-center text-xs text-hh-red">
              دریافت کارت دیجیتال ورود ممکن نشد. لطفاً دوباره تلاش کنید.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-hh-text">{pass.eventTitle}</h3>
                  <p className="mt-0.5 text-xs text-hh-muted">
                    دارنده بلیت: {pass.holderDisplayName} • جایگاه: {pass.tierName}
                  </p>
                </div>
                <Badge variant={pass.status === 'ACTIVE' ? 'green' : 'gold'}>
                  {pass.status === 'ACTIVE'
                    ? 'فعال برای گیت'
                    : pass.status === 'USED'
                      ? 'اسکن‌شده'
                      : pass.status}
                </Badge>
              </div>

              <QrCard
                value={pass.qrPayload}
                codeLabel={pass.ticketCode}
                subtitle="این کد QR را در گیت ورودی مجموعه به اپراتور نشان دهید تا امتیاز حضور شما ثبت شود."
              />

              <div className="grid gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5 text-xs">
                <div className="flex items-center gap-2 text-hh-text">
                  <MapPin className="h-4 w-4 shrink-0 text-hh-cyan" />
                  <span>
                    {pass.venueName} — {pass.venueAddress}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-hh-muted">
                  <Calendar className="h-4 w-4 shrink-0 text-hh-purple" />
                  <span className="hh-tabular">
                    شروع: {formatJalaliDateTime(pass.eventStartAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-hh-border/70 pt-2">
                  <span className="text-hh-muted">مبلغ پرداخت‌شده:</span>
                  <span className="hh-tabular font-bold text-hh-green">
                    {formatCurrencyIrr(pass.pricePaidIrr, { unit: 'IRR' })}
                  </span>
                </div>
              </div>
            </>
          )}

          <Button variant="secondary" fullWidth onClick={closeModal}>
            بستن
          </Button>
        </div>
      </Card>
    </div>
  );
}
