'use client';

import { Banknote, FileText } from 'lucide-react';

import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useSellerFinancePage } from '@/hooks/pages/seller/useSellerFinancePage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';

import { SELLER_CONSOLE_NAV } from './seller-nav';

/**
 * S04–S05 — دفترکل امانی فروشنده، درخواست تسویه و قرارداد تجاری نسخه‌دار (Thin View)
 */
export function SellerFinanceView() {
  const {
    ledger,
    contract,
    isLoading,
    payoutToman,
    setPayoutToman,
    payoutIrrPreview,
    payoutPending,
    handleRequestPayout,
    commissionRate,
    setCommissionRate,
    holdingPeriodHours,
    setHoldingPeriodHours,
    shebaNumber,
    setShebaNumber,
    cardNumber,
    setCardNumber,
    accountOwnerName,
    setAccountOwnerName,
    bankName,
    setBankName,
    notes,
    setNotes,
    contractPending,
    handleSubmitContract,
  } = useSellerFinancePage();

  return (
    <ConsoleShell
      consoleTitle="پنل فروشنده فروشگاه"
      roleHeaderLabel="فروشنده فروشگاه"
      pageTitle="دفترکل امانی و قرارداد تجاری فروشگاه"
      pageSubtitle="رهگیری وجوه قفل‌شده در حساب امانی، موجودی قابل برداشت و قرارداد شبا"
      navItems={SELLER_CONSOLE_NAV}
      kpiStrip={
        ledger ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="موجودی قفل‌شده در امانت"
              value={formatCurrencyIrr(ledger.holdingBalanceIrr, { unit: 'IRR' })}
              tone="gold"
            />
            <KpiCard
              label="موجودی قابل تسویه"
              value={formatCurrencyIrr(ledger.availableBalanceIrr, { unit: 'IRR' })}
              tone="green"
            />
            <KpiCard
              label="تسویه در حال پردازش"
              value={formatCurrencyIrr(ledger.settlementPendingBalanceIrr, { unit: 'IRR' })}
              tone="cyan"
            />
            <KpiCard
              label="کل واریزهای انجام‌شده"
              value={formatCurrencyIrr(ledger.totalPaidOutIrr, { unit: 'IRR' })}
              tone="purple"
            />
          </div>
        ) : null
      }
    >
      {isLoading ? (
        <CardListSkeleton />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Payout Request (S04) */}
          <Card className="flex flex-col gap-4 p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
              <Banknote className="h-5 w-5 text-hh-green" />
              درخواست تسویه موجودی آزادشده
            </h2>
            <p className="text-xs leading-6 text-hh-muted">
              پس از تایید تحویل کالا توسط خریدار (یا اتمام مهلت ۴۸ ساعته)، وجه از حالت امانت به موجودی قابل تسویه منتقل می‌شود.
            </p>
            <div>
              <Input
                label="مبلغ درخواستی تسویه (تومان)"
                type="number"
                value={payoutToman}
                onChange={(e) => setPayoutToman(e.target.value)}
              />
              <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                مقدار ارسالی به API: {formatCurrencyIrr(payoutIrrPreview, { unit: 'IRR' })}
              </p>
            </div>
            <Button
              isLoading={payoutPending}
              disabled={payoutIrrPreview < 10000}
              onClick={() => void handleRequestPayout()}
            >
              ثبت درخواست تسویه فروشنده
            </Button>
          </Card>

          {/* Store Commercial Contract (S05) */}
          <Card className="flex flex-col gap-4 p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
              <FileText className="h-5 w-5 text-hh-purple" />
              قرارداد تجاری نسخه‌دار فروشگاه
            </h2>
            {contract ? (
              <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs leading-6">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-hh-text">وضعیت قرارداد فعلی</span>
                  <Badge variant={contract.status === 'ACTIVE' ? 'green' : 'gold'}>
                    {translateStatus(contract.status)}
                  </Badge>
                </div>
                {contract.activeVersion ? (
                  <p className="hh-tabular mt-1 text-hh-muted">
                    نسخه v{toPersianDigits(contract.activeVersion.versionNumber)} • کارمزد:{' '}
                    {toPersianDigits(contract.activeVersion.commissionRate)}٪ • شبا:{' '}
                    {contract.activeVersion.maskedShebaNumber}
                  </p>
                ) : null}
                {contract.versions.length > 0 ? (
                  <div className="mt-2 flex flex-col gap-1 border-t border-hh-border pt-2">
                    <span className="font-bold text-hh-cyan">نسخه‌های ثبت‌شده قرارداد:</span>
                    {contract.versions.map((ver) => (
                      <div key={ver.id} className="flex justify-between text-[11px]">
                        <span className="hh-tabular">
                          v{toPersianDigits(ver.versionNumber)} • کارمزد{' '}
                          {toPersianDigits(ver.commissionRate)}٪
                        </span>
                        <span className={ver.verified ? 'text-hh-green' : 'text-hh-gold'}>
                          {ver.verified ? 'تاییدشده' : 'در انتظار ممیزی'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="نرخ کارمزد پیشنهادی (٪)"
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
              />
              <Input
                label="دوره امانت (ساعت)"
                type="number"
                value={holdingPeriodHours}
                onChange={(e) => setHoldingPeriodHours(e.target.value)}
              />
              <Input
                label="شماره شبا (IR...)"
                value={shebaNumber}
                onChange={(e) => setShebaNumber(e.target.value)}
                placeholder="IR000000000000000000000000"
              />
              <Input
                label="نام صاحب حساب"
                value={accountOwnerName}
                onChange={(e) => setAccountOwnerName(e.target.value)}
              />
              <Input
                label="نام بانک"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              />
              <Input
                label="شماره کارت (اختیاری)"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>
            <Input
              label="توضیحات قرارداد"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button isLoading={contractPending} onClick={() => void handleSubmitContract()}>
              ثبت نسخه جدید قرارداد برای تایید ادمین
            </Button>
          </Card>
        </div>
      )}
    </ConsoleShell>
  );
}

