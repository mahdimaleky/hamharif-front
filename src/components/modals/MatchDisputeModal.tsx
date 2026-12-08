'use client';

import { Upload } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Input';
import type { useMatchDisputeModal } from '@/hooks/pages/modals/useMatchDisputeModal';
import type { MatchResponse } from '@/types';

export interface MatchDisputeModalProps {
  match: MatchResponse;
  controller: ReturnType<typeof useMatchDisputeModal>;
}

/**
 * X13 — اعتراض به نتیجه (Thin View)
 */
export function MatchDisputeModal({ match, controller }: MatchDisputeModalProps) {
  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="اعتراض به نتیجه"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <h2 className="text-lg font-extrabold text-hh-text">اعتراض به نتیجه</h2>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-4 py-3 text-xs text-hh-text">
            مسابقه: {match.gameTitle || 'بازی'} /{' '}
            <span className="hh-tabular">{match.matchCode}</span>
          </div>

          <Textarea
            label="شرح اختلاف"
            placeholder="نتیجه ثبت‌شده با تصویر پایان بازی متفاوت است..."
            value={controller.reason}
            onChange={(e) => controller.setReason(e.target.value)}
          />

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-border bg-hh-bg/60 py-3.5 text-xs font-medium text-hh-text hover:border-hh-purple">
            <Upload className="h-4 w-4 text-hh-purple" />
            <span>
              {controller.isUploading
                ? 'در حال آپلود مدرک...'
                : controller.proofAttachmentId
                  ? 'مدرک اختلاف پیوست شد ✓'
                  : 'انتخاب تصویر / پی‌دی‌اف / ویدیو مدرک'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => controller.uploadProof(e.target.files?.[0])}
            />
          </label>

          {controller.uploadError ? (
            <div className="flex flex-col gap-2">
              <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-3 text-center text-xs text-hh-red">
                آپلود ناموفق بود؛ اتصال را بررسی و دوباره تلاش کن.
              </div>
              <Button variant="secondary" onClick={controller.retryUpload}>
                تلاش دوباره برای آپلود
              </Button>
            </div>
          ) : null}

          <Button
            fullWidth
            size="lg"
            isLoading={controller.isSubmitting}
            onClick={controller.submitDispute}
          >
            ارسال اختلاف برای داوری
          </Button>

          <p className="text-center text-xs text-hh-muted">
            تا تعیین تکلیف، نتیجه نهایی و تغییر امتیاز قطعی نمایش داده نمی‌شود.
          </p>
        </div>
      </Card>
    </div>
  );
}

