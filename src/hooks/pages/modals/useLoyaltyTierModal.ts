'use client';

import {
  useLoyaltyAccountQuery,
  useLoyaltyTransactionsQuery,
  useLoyaltyVouchersQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import type { LoyaltyTierEnum } from '@/types';

export const LOYALTY_TIER_META: Record<
  LoyaltyTierEnum,
  { label: string; minPoints: number; nextTier?: string; perk: string }
> = {
  BRONZE: {
    label: 'برنزی',
    minPoints: 0,
    nextTier: 'نقره‌ای',
    perk: 'کسب امتیاز پایه در رزرو و مسابقات',
  },
  SILVER: {
    label: 'نقره‌ای',
    minPoints: 500,
    nextTier: 'طلایی',
    perk: '۵٪ بونوس امتیاز در ساعت‌های خوش',
  },
  GOLD: {
    label: 'طلایی',
    minPoints: 1500,
    nextTier: 'پلاتینیوم',
    perk: 'اولویت رزرو و بن‌های تخفیف ماهانه',
  },
  PLATINUM: {
    label: 'پلاتینیوم',
    minPoints: 4000,
    nextTier: 'الماسی',
    perk: 'دعوت به رویدادهای ویژه و کارمزد کمتر',
  },
  DIAMOND: {
    label: 'الماسی',
    minPoints: 10000,
    perk: 'بالاترین ضریب وفاداری و دسترسی VIP',
  },
};

/**
 * X22 — مودال تراز و سطح وفاداری
 */
export function useLoyaltyTierModal(isOpen: boolean, onClose: () => void) {
  const accountQuery = useLoyaltyAccountQuery(isOpen);
  const transactionsQuery = useLoyaltyTransactionsQuery({ page: 0, size: 15 }, isOpen);
  const vouchersQuery = useLoyaltyVouchersQuery({ page: 0, size: 10 }, isOpen);

  const account = accountQuery.data ?? null;
  const tierInfo = account ? LOYALTY_TIER_META[account.tier] : LOYALTY_TIER_META.BRONZE;

  return {
    isOpen,
    account,
    tierInfo,
    transactions: transactionsQuery.data?.content ?? [],
    vouchers: vouchersQuery.data?.content ?? [],
    isLoading: accountQuery.isLoading || transactionsQuery.isLoading,
    closeModal: onClose,
  };
}

