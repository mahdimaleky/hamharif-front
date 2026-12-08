'use client';

import { Crown, ShieldAlert } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useSubscriptionManageModal } from '@/hooks/pages/modals/useSubscriptionManageModal';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { SubscriptionResponse } from '@/types';

export interface SubscriptionManageModalProps {
  subscription: SubscriptionResponse | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * X24 — مودال مدیریت و لغو اشتراک (Thin View)
 */
export function SubscriptionManageModal({
  subscription,
  isOpen,
  onClose,
}: SubscriptionManageModalProps) {
  const controller = useSubscriptionManageModal(subscription, isOpen, onClose);

  if (!controller.isOpen || !controller.subscription) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مدیریت اشتراک هم‌حریف"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-hh-gold" />
            <h2 className="text-lg font-extrabold text-hh-text">مدیریت اشتراک</h2>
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
          <div className="rounded-[var(--radius-sm)] border border-hh-purple/30 bg-hh-purple/10 p-4 text-xs leading-6">
            <div className="flex items-center justify-between">
              <span className="text-base font-extrabold text-hh-text">
                {controller.subscription.planName}
              </span>
              <Badge variant={controller.subscription.status === 'ACTIVE' ? 'green' : 'neutral'}>
                {controller.subscription.status === 'ACTIVE' ? 'فعال' : controller.subscription.status}
              </Badge>
            </div>
            <p className="hh-tabular mt-1 text-hh-muted">
              شروع دوره: {formatJalaliDateTime(controller.subscription.startDate)}
            </p>
            <p className="hh-tabular text-hh-muted">
              انقضای دوره: {formatJalaliDateTime(controller.subscription.endDate)}
            </p>
            <p className="mt-1 text-hh-cyan">
              تمدید خودکار: {controller.subscription.autoRenew ? 'روشن' : 'خاموش'}
            </p>
            <p className="hh-tabular mt-1 text-hh-gold">
              مسابقات آنلاین امروز:{' '}
              {toPersianDigits(controller.subscription.usageStats.onlineMatchesToday)} از{' '}
              {toPersianDigits(controller.subscription.planFeatures.maxOnlineMatchesPerDay)}
            </p>
          </div>

          {controller.subscription.status === 'ACTIVE' ? (
            <div className="rounded-[var(--radius-sm)] border border-hh-red/30 bg-hh-red/10 p-3 text-xs text-hh-red">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldAlert className="h-4 w-4" />
                لغو اشتراک
              </div>
              <p className="mt-1 leading-5">
                با لغو اشتراک، تمدید خودکار متوقف می‌شود اما مزایای شما تا تاریخ پایان دوره جاری فعال خواهد ماند.
              </p>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            {controller.subscription.status === 'ACTIVE' ? (
              <Button
                variant="danger"
                fullWidth
                isLoading={controller.isPending}
                onClick={() => void controller.handleCancelSubscription()}
              >
                تایید لغو اشتراک
              </Button>
            ) : null}
            <Button variant="secondary" fullWidth onClick={controller.closeModal}>
              بستن
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
