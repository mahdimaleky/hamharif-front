'use client';

import { ArrowDownLeft, Banknote, FileText, Landmark } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useVenueOwnerFinancePage } from '@/hooks/pages/venue/useVenueOwnerFinancePage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

import { VENUE_CONSOLE_NAV } from './venue-nav';

/**
 * V04–V05 — دفترکل مالی شعبه، درخواست تسویه پایا/ساتنا و قرارداد تجاری (Thin View)
 */
export function VenueOwnerFinanceView() {
  const {
    myVenues,
    effectiveVenueId,
    switchVenue,
    ledger,
    entries,
    settlements,
    contract,
    contractVersions,
    isLoading,
    settlementAmountToman,
    setSettlementAmountToman,
    settlementIrrPreview,
    settlementNotes,
    setSettlementNotes,
    settlementPending,
    handleRequestSettlement,
    shebaNumber,
    setShebaNumber,
    accountOwnerName,
    setAccountOwnerName,
    bankName,
    setBankName,
    cardNumber,
    setCardNumber,
    bankPending,
    handleUpdateBankDetails,
  } = useVenueOwnerFinancePage();

  return (
    <ConsoleShell
      consoleTitle="پنل مالک مجموعه"
      roleHeaderLabel="مالک مجموعه"
      pageTitle="دفترکل مالی، تسویه‌حساب و قرارداد"
      pageSubtitle="مبالغ و تسویه‌ها در این کنسول به صورت دقیق با واحد پایه ریال (IRR) ثبت و گزارش می‌شوند"
      navItems={VENUE_CONSOLE_NAV}
      kpiStrip={
        ledger ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="موجودی در انتظار آزادسازی"
              value={formatCurrencyIrr(ledger.holdingBalanceIrr, { unit: 'IRR' })}
              tone="gold"
            />
            <KpiCard
              label="موجودی قابل برداشت"
              value={formatCurrencyIrr(ledger.availableBalanceIrr, { unit: 'IRR' })}
              tone="green"
            />
            <KpiCard
              label="تسویه در حال بررسی"
              value={formatCurrencyIrr(ledger.settlementPendingBalanceIrr, { unit: 'IRR' })}
              tone="cyan"
            />
            <KpiCard
              label="کل درآمد ناخالص"
              value={formatCurrencyIrr(ledger.totalGrossEarningsIrr, { unit: 'IRR' })}
              tone="purple"
            />
          </div>
        ) : null
      }
    >
      <div className="flex flex-col gap-6">
        {myVenues.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {myVenues.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => switchVenue(v.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                  v.id === effectiveVenueId
                    ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                    : 'border-hh-border bg-hh-surface text-hh-muted'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        ) : null}

        {!effectiveVenueId ? (
          <EmptyState title="شعبه‌ای انتخاب نشده است" />
        ) : isLoading ? (
          <CardListSkeleton />
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Settlement Request (V04) */}
              <Card className="flex flex-col gap-4 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Banknote className="h-4 w-4 text-hh-green" />
                  ثبت درخواست تسویه پایا / ساتنا
                </h2>
                <div>
                  <Input
                    label="مبلغ درخواستی (تومان)"
                    type="number"
                    value={settlementAmountToman}
                    onChange={(e) => setSettlementAmountToman(e.target.value)}
                  />
                  <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                    مبلغ ارسالی به API: {formatCurrencyIrr(settlementIrrPreview, { unit: 'IRR' })} (حداقل ۱۰۰,۰۰۰ ریال)
                  </p>
                </div>
                <Input
                  label="توضیحات تسویه (اختیاری)"
                  value={settlementNotes}
                  onChange={(e) => setSettlementNotes(e.target.value)}
                  placeholder="تسویه پایان هفته..."
                />
                <Button
                  isLoading={settlementPending}
                  disabled={settlementIrrPreview < 100000}
                  onClick={() => void handleRequestSettlement()}
                >
                  ثبت درخواست تسویه‌حساب
                </Button>
              </Card>

              {/* Commercial Contract & Bank Sheba (V05) */}
              <Card className="flex flex-col gap-4 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <FileText className="h-4 w-4 text-hh-purple" />
                  قرارداد تجاری و حساب بانکی
                </h2>
                {contract ? (
                  <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs leading-6">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-hh-text">
                        نسخه قرارداد: v{toPersianDigits(contract.currentVersionNumber)}
                      </span>
                      <Badge variant={contract.status === 'ACTIVE' ? 'green' : 'gold'}>
                        {translateStatus(contract.status)}
                      </Badge>
                    </div>
                    <p className="hh-tabular text-hh-muted">
                      کارمزد پلتفرم: {toPersianDigits(contract.currentCommissionRate)}٪ • شبا فعلی:{' '}
                      {contract.shebaNumber}
                    </p>
                    <p className="text-hh-muted">صاحب حساب: {contract.accountOwnerName}</p>
                    {contractVersions.length > 0 ? (
                      <div className="mt-2 flex flex-col gap-1 border-t border-hh-border pt-2">
                        <span className="font-bold text-hh-cyan">تاریخچه نسخه‌های قرارداد:</span>
                        {contractVersions.map((ver) => (
                          <div key={ver.id} className="flex justify-between text-[11px]">
                            <span className="hh-tabular">
                              v{toPersianDigits(ver.versionNumber)} • کارمزد{' '}
                              {toPersianDigits(ver.commissionRate)}٪
                            </span>
                            <span className={ver.isVerified ? 'text-hh-green' : 'text-hh-gold'}>
                              {ver.isVerified ? 'تاییدشده' : 'در انتظار'}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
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
                    placeholder="نام و نام خانوادگی"
                  />
                  <Input
                    label="نام بانک"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="سامان / ملت / ..."
                  />
                  <Input
                    label="شماره کارت (اختیاری)"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="۶۲۱۹..."
                  />
                </div>
                <Button isLoading={bankPending} onClick={() => void handleUpdateBankDetails()}>
                  به‌روزرسانی مشخصات بانکی قرارداد
                </Button>
              </Card>
            </div>

            {/* Settlements History & Ledger Entries */}
            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Landmark className="h-4 w-4 text-hh-cyan" />
                  درخواست‌های تسویه اخیر
                </h2>
                {settlements.length === 0 ? (
                  <p className="text-xs text-hh-muted">درخواست تسویه‌ای ثبت نشده است.</p>
                ) : (
                  settlements.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="hh-tabular font-bold text-hh-text">
                          {formatCurrencyIrr(s.amountIrr, { unit: 'IRR' })}
                        </p>
                        <p className="hh-tabular text-[11px] text-hh-muted">
                          {formatJalaliDateTime(s.createdAt)} • کد پیگیری: {s.payoutTrackingCode || 'در انتظار'}
                        </p>
                      </div>
                      <Badge variant={s.status === 'SETTLED' ? 'green' : s.status === 'REJECTED' ? 'red' : 'gold'}>
                        {translateStatus(s.status)}
                      </Badge>
                    </div>
                  ))
                )}
              </Card>

              <Card className="flex flex-col gap-3 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <ArrowDownLeft className="h-4 w-4 text-hh-gold" />
                  ردیف‌های دفترکل مالی (ریال)
                </h2>
                {entries.length === 0 ? (
                  <p className="text-xs text-hh-muted">تراکنشی در دفترکل ثبت نشده است.</p>
                ) : (
                  entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-hh-text">{entry.entryType}</p>
                        <p className="hh-tabular text-[11px] text-hh-muted">
                          {formatJalaliDateTime(entry.createdAt)}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="hh-tabular font-bold text-hh-green">
                          سهم مجموعه: {formatCurrencyIrr(entry.venueNetIrr, { unit: 'IRR' })}
                        </p>
                        <p className="hh-tabular text-[10px] text-hh-muted">
                          ناخالص: {formatCurrencyIrr(entry.grossAmountIrr, { unit: 'IRR' })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </ConsoleShell>
  );
}

