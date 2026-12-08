'use client';

import { ArrowUpRight } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useWalletPage } from '@/hooks/pages/wallet/useWalletPage';
import {
  cn,
  formatCurrencyIrr,
  formatJalaliDateTime,
  toPersianDigits,
} from '@/lib/utils';
import type { WalletTransactionTypeEnum } from '@/types';

const TX_TYPE_LABELS: Record<WalletTransactionTypeEnum, string> = {
  DEPOSIT: 'شارژ کیف پول',
  WITHDRAWAL: 'برداشت',
  PAYMENT: 'پرداخت',
  REFUND: 'بازپرداخت',
  REVERSAL: 'برگشت تراکنش',
};

/**
 * M12 — کیف پول (IRR / ریال) (Thin View)
 */
export function WalletView() {
  const {
    wallet,
    isLoadingWallet,
    transactions,
    isLoadingTransactions,
    filterType,
    setFilterType,
    pageNumber,
    totalPages,
    isFirst,
    hasNext,
    nextPage,
    prevPage,
    form,
    isToppingUp,
    handleTopUpSubmit,
  } = useWalletPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">کیف پول</h1>
          <p className="text-sm text-hh-muted">همهٔ پرداخت‌ها و بازگشت وجوه در یک‌جا</p>
        </div>

        {/* Balance Card */}
        <Card className="flex flex-col gap-3 p-5">
          <span className="text-xs text-hh-muted">موجودی قابل استفاده</span>
          {isLoadingWallet ? (
            <div className="h-9 w-48 animate-pulse rounded-lg bg-hh-raised" />
          ) : (
            <>
              <p className="hh-tabular text-3xl font-extrabold text-hh-cyan">
                {formatCurrencyIrr(wallet?.balanceIrr ?? 0, { unit: 'IRR' })}
              </p>
              <p className="hh-tabular text-xs text-hh-muted">
                معادل {formatCurrencyIrr(wallet?.balanceIrr ?? 0, { unit: 'TOMAN' })} • ریال / IRR
              </p>
            </>
          )}

          <form onSubmit={handleTopUpSubmit} className="mt-2 flex flex-col gap-3 border-t border-hh-border pt-4">
            <Input
              label="مبلغ شارژ به ریال (IRR)"
              placeholder="1000000"
              inputMode="numeric"
              dir="ltr"
              className="hh-tabular text-end"
              hint="حداقل شارژ ۱۰,۰۰۰ ریال است (پیشنهادی: ۱,۰۰۰,۰۰۰ ریال)."
              error={form.formState.errors.amountIrr?.message}
              {...form.register('amountIrr')}
            />
            <Button type="submit" fullWidth size="lg" isLoading={isToppingUp}>
              شارژ کیف پول
            </Button>
          </form>
        </Card>

        {/* Transaction Filters */}
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { key: 'ALL', label: 'همه' },
              { key: 'PAYMENT', label: 'پرداخت' },
              { key: 'REFUND', label: 'بازگشت' },
              { key: 'DEPOSIT', label: 'واریز' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilterType(item.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2 text-xs font-bold transition',
                filterType === item.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Recent Transactions */}
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-hh-text">تراکنش‌های اخیر</h2>
          {isLoadingTransactions ? (
            <CardListSkeleton count={3} />
          ) : transactions.length === 0 ? (
            <EmptyState
              title="تراکنشی ثبت نشده است"
              description="پس از شارژ کیف پول یا پرداخت رزرو، سابقه تراکنش‌ها اینجا نمایش داده می‌شود."
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {transactions.map((tx) => {
                const isCredit =
                  tx.transactionType === 'DEPOSIT' ||
                  tx.transactionType === 'REFUND' ||
                  tx.transactionType === 'REVERSAL';

                return (
                  <Card key={tx.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="flex flex-col gap-1 text-start">
                      <span className="text-sm font-bold text-hh-text">
                        {tx.description || TX_TYPE_LABELS[tx.transactionType]}
                      </span>
                      <span className="hh-tabular inline-flex items-center gap-1 text-xs text-hh-muted">
                        {formatJalaliDateTime(tx.createdAt)}
                        {tx.referenceId ? (
                          <span className="inline-flex items-center gap-0.5 text-hh-cyan">
                            • رسید
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        ) : null}
                      </span>
                    </div>

                    <span
                      className={cn(
                        'hh-tabular text-sm font-extrabold',
                        isCredit ? 'text-hh-green' : 'text-hh-text',
                      )}
                    >
                      {isCredit ? '+' : '-'}
                      {formatCurrencyIrr(Math.abs(tx.amountIrr), { unit: 'IRR' })}
                    </span>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-4">
            <Button variant="secondary" size="sm" disabled={isFirst} onClick={prevPage}>
              قبلی
            </Button>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(pageNumber + 1)} از {toPersianDigits(totalPages)}
            </span>
            <Button variant="secondary" size="sm" disabled={!hasNext} onClick={nextPage}>
              بعدی
            </Button>
          </div>
        ) : null}
      </div>
    </PlayerShell>
  );
}

