'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/constants';
import {
  useTopUpWalletMutation,
  useWalletQuery,
  useWalletTransactionsQuery,
} from '@/hooks/queries/useBillingLoyaltyQueries';
import { usePagination } from '@/hooks/shared/usePagination';
import { resolveGatewayRedirectUrl, toEnglishDigits } from '@/lib/utils';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { WalletTransactionTypeEnum } from '@/types';

const topUpSchema = z.object({
  amountIrr: z
    .string()
    .refine((v) => {
      const n = Number(toEnglishDigits(v).replace(/,/g, ''));
      return Number.isFinite(n) && n >= 10000;
    }, 'حداقل مبلغ شارژ ۱۰,۰۰۰ ریال است.'),
});

export type TopUpFormValues = z.infer<typeof topUpSchema>;

export function useWalletPage() {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const pagination = usePagination(0, 15);
  const [filterType, setFilterType] = useState<WalletTransactionTypeEnum | 'ALL'>('ALL');

  const walletQuery = useWalletQuery(Boolean(accessToken));
  const txQuery = useWalletTransactionsQuery({
    transactionType: filterType === 'ALL' ? undefined : filterType,
    page: pagination.page,
    size: pagination.size,
  });

  const topUpMutation = useTopUpWalletMutation();

  const form = useForm<TopUpFormValues>({
    resolver: zodResolver(topUpSchema),
    defaultValues: {
      amountIrr: '1000000',
    },
  });

  const handleTopUpSubmit = form.handleSubmit(async (values) => {
    const amountIrr = Number(toEnglishDigits(values.amountIrr).replace(/,/g, ''));
    const callbackUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${ROUTES.CHECKOUT_CALLBACK}`
        : undefined;

    const initiated = await topUpMutation.mutateAsync({
      amountIrr,
      callbackUrl,
    });

    if (initiated.paymentGatewayUrl && typeof window !== 'undefined') {
      window.location.assign(resolveGatewayRedirectUrl(initiated.paymentGatewayUrl));
    }
  });

  return {
    wallet: walletQuery.data ?? null,
    isLoadingWallet: walletQuery.isLoading,
    transactions: txQuery.data?.content ?? [],
    isLoadingTransactions: txQuery.isLoading,
    filterType,
    setFilterType: (next: WalletTransactionTypeEnum | 'ALL') => {
      setFilterType(next);
      pagination.resetPage();
    },
    pageNumber: txQuery.data?.pageNumber ?? 0,
    totalPages: txQuery.data?.totalPages ?? 1,
    isFirst: txQuery.data?.isFirst ?? true,
    hasNext: txQuery.data?.hasNext ?? false,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
    form,
    isToppingUp: topUpMutation.isPending,
    handleTopUpSubmit,
  };
}

