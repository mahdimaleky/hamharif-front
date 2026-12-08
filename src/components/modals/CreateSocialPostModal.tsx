'use client';

import { Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useCreateSocialPostModal } from '@/hooks/pages/modals/useCreateSocialPostModal';
import type { LinkedDomainTypeEnum } from '@/types';

export interface CreateSocialPostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * X15 — مودال انتشار پست در فید جامعه (Thin View)
 */
export function CreateSocialPostModal({ isOpen, onClose }: CreateSocialPostModalProps) {
  const controller = useCreateSocialPostModal(isOpen, onClose);

  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="انتشار پست در فید هم‌حریف"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-lg p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-hh-purple" />
            <h2 className="text-lg font-extrabold text-hh-text">انتشار پست جدید</h2>
          </div>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-hh-text">متن پست</label>
            <textarea
              rows={4}
              value={controller.content}
              onChange={(e) => controller.setContent(e.target.value)}
              placeholder="تجربه مسابقه امروز، درخواست هم‌تیمی یا تحلیل بازی را با جامعه هم‌حریف به اشتراک بگذارید..."
              className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg p-3 text-sm text-hh-text placeholder:text-hh-muted focus:border-hh-purple focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-hh-muted">
              اتصال به رویداد / مسابقه (اختیاری)
            </label>
            <select
              value={controller.linkedDomainType}
              onChange={(e) =>
                controller.setLinkedDomainType(e.target.value as LinkedDomainTypeEnum)
              }
              className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text focus:border-hh-purple focus:outline-none"
            >
              <option value="NONE">بدون پیوست دامنه‌ای</option>
              <option value="MATCH">مرتبط با یک مسابقه</option>
              <option value="TOURNAMENT">مرتبط با یک تورنمنت</option>
              <option value="VENUE_EVENT">مرتبط با یک رویداد سالن</option>
            </select>
          </div>

          {controller.linkedDomainType !== 'NONE' ? (
            <Input
              label="شناسه مورد نظر (UUID)"
              value={controller.linkedDomainId}
              onChange={(e) => controller.setLinkedDomainId(e.target.value)}
              placeholder="شناسه مسابقه، تورنمنت یا رویداد"
            />
          ) : null}

          {controller.errorMessage ? (
            <p className="text-xs font-medium text-hh-red">{controller.errorMessage}</p>
          ) : null}

          <div className="flex gap-2">
            <Button
              fullWidth
              isLoading={controller.isPending}
              onClick={() => void controller.handleSubmit()}
            >
              انتشار در فید
            </Button>
            <Button variant="secondary" onClick={controller.closeModal}>
              انصراف
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
