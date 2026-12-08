'use client';

import { Award, History, Ticket } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLoyaltyTierModal } from '@/hooks/pages/modals/useLoyaltyTierModal';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

export interface LoyaltyTierModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * X22 — مودال تراز و سطح وفاداری و تاریخچه امتیازات و بن‌ها (Thin View)
 */
export function LoyaltyTierModal({ isOpen, onClose }: LoyaltyTierModalProps) {
  const controller = useLoyaltyTierModal(isOpen, onClose);

  if (!controller.isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تراز و سطح وفاداری"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="max-h-[90dvh] w-full max-w-lg overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-hh-gold" />
            <h2 className="text-lg font-extrabold text-hh-text">تراز و سطح وفاداری</h2>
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
          {controller.isLoading ? (
            <Skeleton className="h-44 w-full" />
          ) : (
            <>
              <div className="rounded-[var(--radius-sm)] border border-hh-gold/30 bg-hh-gold/10 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-hh-muted">سطح فعلی باشگاه مشتریان</p>
                    <p className="mt-0.5 text-lg font-extrabold text-hh-gold">
                      سطح {controller.tierInfo.label}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-xs text-hh-muted">موجودی قابل مصرف</p>
                    <p className="hh-tabular text-xl font-extrabold text-hh-cyan">
                      {toPersianDigits(controller.account?.balance ?? 0)} امتیاز
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-hh-text">{controller.tierInfo.perk}</p>
                <div className="mt-2 flex justify-between border-t border-hh-gold/20 pt-2 text-[11px] text-hh-muted">
                  <span className="hh-tabular">
                    کل امتیاز کسب‌شده: {toPersianDigits(controller.account?.lifetimeEarned ?? 0)}
                  </span>
                  <span className="hh-tabular">
                    مصرف‌شده: {toPersianDigits(controller.account?.lifetimeSpent ?? 0)}
                  </span>
                </div>
              </div>

              {controller.vouchers.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-hh-text">
                    <Ticket className="h-4 w-4 text-hh-purple" />
                    بن‌های تخفیف و جایزه من
                  </p>
                  {controller.vouchers.map((voucher) => (
                    <div
                      key={voucher.id}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-hh-text">{voucher.rewardTitle}</p>
                        <p className="hh-tabular text-[11px] text-hh-cyan">
                          کد: {voucher.voucherCode}
                        </p>
                      </div>
                      <Badge variant={voucher.status === 'ACTIVE' ? 'green' : 'neutral'}>
                        {voucher.status === 'ACTIVE' ? 'فعال' : voucher.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-col gap-2">
                <p className="flex items-center gap-1.5 text-xs font-bold text-hh-text">
                  <History className="h-4 w-4 text-hh-cyan" />
                  گردش امتیازات اخیر
                </p>
                {controller.transactions.length === 0 ? (
                  <p className="text-xs text-hh-muted">تراکنش امتیازی ثبت نشده است.</p>
                ) : (
                  controller.transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/50 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-hh-text">
                          {tx.description || tx.source}
                        </p>
                        <p className="hh-tabular text-[10px] text-hh-muted">
                          {formatJalaliDateTime(tx.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`hh-tabular font-bold ${
                          tx.amount >= 0 ? 'text-hh-green' : 'text-hh-red'
                        }`}
                      >
                        {tx.amount >= 0 ? `+${toPersianDigits(tx.amount)}` : toPersianDigits(tx.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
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
