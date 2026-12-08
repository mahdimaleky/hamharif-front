'use client';

import { Star, X } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Input';
import type { useVenueReviewModal } from '@/hooks/pages/modals/useVenueReviewModal';
import { cn, formatJalali } from '@/lib/utils';

export interface VenueReviewModalProps {
  controller: ReturnType<typeof useVenueReviewModal>;
}

function RatingRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-4 py-3">
      <span className="text-xs font-medium text-hh-muted">{label}</span>
      <div dir="ltr" className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} ستاره`}
            className="p-0.5 transition hover:scale-110"
          >
            <Star
              className={cn(
                'h-4 w-4',
                star <= value ? 'fill-hh-gold text-hh-gold' : 'text-hh-border',
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * X16 — ثبت تجربه و استفاده از پاداش (Thin View)
 */
export function VenueReviewModal({ controller }: VenueReviewModalProps) {
  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ثبت تجربه و استفاده از پاداش"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="max-h-[90dvh] w-full max-w-md overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <h2 className="text-lg font-extrabold text-hh-text">ثبت تجربه و استفاده از پاداش</h2>
          <button
            type="button"
            onClick={controller.closeModal}
            aria-label="بستن"
            className="text-hh-muted hover:text-hh-text"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <RatingRow
            label="نظافت مجموعه"
            value={controller.ratingCleanliness}
            onChange={controller.setRatingCleanliness}
          />
          <RatingRow
            label="کیفیت تجهیزات"
            value={controller.ratingEquipment}
            onChange={controller.setRatingEquipment}
          />
          <RatingRow
            label="رفتار کارکنان"
            value={controller.ratingStaff}
            onChange={controller.setRatingStaff}
          />
          <RatingRow
            label="روحیه ورزشی"
            value={controller.ratingSportsmanship}
            onChange={controller.setRatingSportsmanship}
          />

          <Textarea
            label="نظر شما – حداکثر ۱۰۰۰ کاراکتر"
            placeholder="تجربه‌ات را بنویس..."
            maxLength={1000}
            value={controller.comment}
            onChange={(e) => controller.setComment(e.target.value)}
          />

          <Button
            fullWidth
            size="lg"
            isLoading={controller.isSubmitting}
            onClick={controller.submitReview}
          >
            ثبت نظر
          </Button>

          <Card variant="raised" className="mt-2 flex flex-col gap-2 p-4 text-start">
            <h3 className="text-sm font-bold text-hh-text">کوپن‌های من</h3>
            {controller.vouchers.length === 0 ? (
              <p className="text-xs text-hh-muted">
                مجموعه مجاز و تاریخ انقضا در جزئیات کوپن نمایش داده می‌شود. مصرف‌شده / منقضی‌شده قابل استفاده نیست.
              </p>
            ) : (
              controller.vouchers.map((voucher) => (
                <div
                  key={voucher.id}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-hh-text">{voucher.rewardTitle}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={voucher.status === 'ACTIVE' ? 'green' : 'gold'}>
                      {voucher.voucherCode}
                    </Badge>
                    <span className="hh-tabular text-hh-muted">
                      {formatJalali(voucher.expiresAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </Card>
    </div>
  );
}

