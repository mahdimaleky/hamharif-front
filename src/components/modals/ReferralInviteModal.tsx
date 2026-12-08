'use client';

import { Check, Copy, Share2, Users } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useReferralInviteModal } from '@/hooks/pages/modals/useReferralInviteModal';
import { toPersianDigits } from '@/lib/utils';

export interface ReferralInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * X23 — مودال کد و آمار دعوت دوستان (Thin View)
 */
export function ReferralInviteModal({ isOpen, onClose }: ReferralInviteModalProps) {
  const controller = useReferralInviteModal(isOpen, onClose);

  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="دعوت از دوستان"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="max-h-[90dvh] w-full max-w-md overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-hh-purple" />
            <h2 className="text-lg font-extrabold text-hh-text">کد و آمار دعوت دوستان</h2>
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
          {controller.isLoading || !controller.stats ? (
            <Skeleton className="h-44 w-full" />
          ) : (
            <>
              <div className="rounded-[var(--radius-sm)] border border-hh-purple/40 bg-hh-purple/10 p-4 text-center">
                <p className="text-xs text-hh-muted">کد معرف اختصاصی شما</p>
                <p className="hh-tabular mt-1 text-2xl font-extrabold tracking-widest text-hh-cyan">
                  {controller.stats.referralCode}
                </p>
                <p className="mt-2 break-all text-[11px] text-hh-muted">
                  {controller.stats.shareLink}
                </p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => void controller.handleCopyCode()}
                  startIcon={
                    controller.copied ? (
                      <Check className="h-4 w-4 text-hh-green" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )
                  }
                >
                  {controller.copied ? 'لینک دعوت کپی شد' : 'کپی لینک دعوت'}
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-2.5">
                  <p className="text-[11px] text-hh-muted">کل دعوت‌ها</p>
                  <p className="hh-tabular mt-1 text-base font-extrabold text-hh-text">
                    {toPersianDigits(controller.stats.totalInvitedCount)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-2.5">
                  <p className="text-[11px] text-hh-muted">تکمیل‌شده</p>
                  <p className="hh-tabular mt-1 text-base font-extrabold text-hh-green">
                    {toPersianDigits(controller.stats.qualifiedCount)}
                  </p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-2.5">
                  <p className="text-[11px] text-hh-muted">امتیاز کسب‌شده</p>
                  <p className="hh-tabular mt-1 text-base font-extrabold text-hh-gold">
                    {toPersianDigits(controller.stats.totalPointsEarned)}
                  </p>
                </div>
              </div>

              {controller.stats.referredUsers.content.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-hh-text">
                    <Users className="h-4 w-4 text-hh-cyan" />
                    دوستان دعوت‌شده
                  </p>
                  {controller.stats.referredUsers.content.map((item) => (
                    <div
                      key={item.userId}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/50 px-3 py-2 text-xs"
                    >
                      <span>{item.displayName}</span>
                      <Badge variant={item.status === 'GRANTED' ? 'green' : 'gold'}>
                        {item.status === 'GRANTED' ? 'پاداش واریز شد' : 'در انتظار اولین بازی'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          )}

          <Button variant="secondary" fullWidth onClick={controller.closeModal}>
            بستن
          </Button>
        </div>
      </Card>
    </div>
  );
}
