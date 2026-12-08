'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DOMAIN_DEFAULTS, ROUTES } from '@/constants';
import { toPersianDigits } from '@/lib/utils';

export interface DailyQuotaLimitModalProps {
  isOpen: boolean;
  usedCount?: number;
  limitCount?: number;
  onClose: () => void;
}

/**
 * X08 — سهمیهٔ امروز تکمیل شد (Thin View)
 */
export function DailyQuotaLimitModal({
  isOpen,
  usedCount = DOMAIN_DEFAULTS.ONLINE_MATCH_DAILY_FREE_LIMIT,
  limitCount = DOMAIN_DEFAULTS.ONLINE_MATCH_DAILY_FREE_LIMIT,
  onClose,
}: DailyQuotaLimitModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سهمیه امروز تکمیل شد"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="flex w-full max-w-md flex-col gap-4 rounded-[var(--radius-md)] border border-hh-border bg-hh-bg p-5">
        <h2 className="text-xl font-extrabold text-hh-text">سهمیهٔ امروز تکمیل شد</h2>

        <Card className="p-5 text-center">
          <p className="hh-tabular text-2xl font-extrabold text-hh-purple">
            {toPersianDigits(usedCount)} از {toPersianDigits(limitCount)} مسابقه استفاده شد
          </p>
          <p className="mt-2 text-xs leading-6 text-hh-muted">
            ارسال یا پذیرش مسابقهٔ ششم تا بازنشانی سهمیه یا ارتقای طرح ممکن نیست.
          </p>
        </Card>

        <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-4 py-3 text-xs">
          <span className="text-hh-muted">بازنشانی روزانه</span>
          <span className="hh-tabular font-bold text-hh-text">۰۰:۰۰ / به وقت تهران</span>
        </div>

        <Link href={ROUTES.MISSIONS} onClick={onClose}>
          <Button fullWidth size="lg">
            مشاهده طرح‌های اشتراک
          </Button>
        </Link>

        <Button fullWidth variant="secondary" onClick={onClose}>
          بازگشت به میدان رقابت
        </Button>

        <Card className="border-hh-cyan/30 p-3 text-center text-xs text-hh-cyan">
          سقف طرح Pro در صفحه طرح فعال به‌صورت دقیق نمایش داده می‌شود.
        </Card>
      </div>
    </div>
  );
}

