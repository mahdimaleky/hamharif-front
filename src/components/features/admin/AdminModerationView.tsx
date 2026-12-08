'use client';

import { AlertTriangle, CheckCircle2, Flame, ShieldCheck, Store, XCircle } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAdminModerationPage } from '@/hooks/pages/admin/useAdminModerationPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

import { ADMIN_CONSOLE_NAV } from './admin-nav';

/**
 * A03–A05 — ممیزی امحای فوری KYC والدین، داوری مسابقات و اختلافات فروشگاه امانی (Thin View)
 */
export function AdminModerationView() {
  const {
    activeTab,
    setActiveTab,
    activeNavHref,
    hasLoadError,
    loadErrorMessage,
    refetchAll,
    rejectionNote,
    setRejectionNote,
    kycList,
    pendingMatches,
    disputes,
    reportedMemorials,
    rankClaims,
    stores,
    storeDisputes,
    isLoading,
    actionPending,
    handleReviewKyc,
    handleVerifyMatch,
    handleResolveMatchDispute,
    handleReviewMemorial,
    handleReviewRankClaim,
    handleApproveStore,
    handleSuspendStore,
    contractVersionIdInput,
    setContractVersionIdInput,
    handleVerifyStoreContractVersion,
    handleResolveStoreDispute,
  } = useAdminModerationPage();

  return (
    <ConsoleShell
      consoleTitle="کنسول مدیریت پلتفرم"
      roleHeaderLabel="مدیر کل"
      pageTitle="ممیزی احراز هویت، داوری مسابقات و اختلافات فروشگاه"
      pageSubtitle="بررسی مدارک سرپرستی با امحای فیزیکی، تایید مسابقات آنلاین و داوری پرونده‌های اختلاف"
      navItems={ADMIN_CONSOLE_NAV}
      activeNavHref={activeNavHref}
      requiredRole="ADMIN"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2 border-b border-hh-border pb-2">
          {[
            { id: 'kyc', label: `مدارک والدین (${toPersianDigits(kycList.length)})` },
            {
              id: 'matches',
              label: `نتیجه و رتبه (${toPersianDigits(
                pendingMatches.length + reportedMemorials.length + rankClaims.length,
              )})`,
            },
            {
              id: 'disputes',
              label: `اختلاف مسابقه (${toPersianDigits(disputes.length)})`,
            },
            {
              id: 'claims_stores',
              label: `فروشگاه و اختلافات (${toPersianDigits(storeDisputes.length)})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as 'kyc' | 'matches' | 'disputes' | 'claims_stores')
              }
              className={`rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === tab.id
                  ? 'bg-hh-raised text-hh-purple'
                  : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {hasLoadError ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 border-hh-red/40 bg-hh-red/10 p-4 text-xs text-hh-red">
            <span>خطا در دریافت صف‌های بررسی: {loadErrorMessage}</span>
            <Button size="sm" variant="danger" onClick={refetchAll}>
              تلاش مجدد
            </Button>
          </Card>
        ) : null}

        {isLoading ? <CardListSkeleton /> : null}

        {/* A03: GUARDIAN KYC SHREDDING QUEUE */}
        {activeTab === 'kyc' ? (
          <div className="flex flex-col gap-4">
            <Card className="border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6 text-hh-green">
              <div className="flex items-center gap-2 font-extrabold">
                <Flame className="h-4 w-4" />
                پروتکل امحای فیزیکی فوری (`KYC Shredding`)
              </div>
              به محض ثبت رای «تایید» یا «رد» در این کارتابل، فایل مدرک سرپرستی بلافاصله و غیرقابل بازگشت از فضای ذخیره‌سازی سرور حذف فیزیکی می‌شود.
            </Card>

            <Input
              label="دلیل رد (در صورت رد مدرک اعمال می‌شود)"
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="مثلاً ناخوانا بودن تصویر مدرک هویتی..."
            />

            {kycList.length === 0 ? (
              <EmptyState title="پرونده KYC منتظر بررسی وجود ندارد" />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {kycList.map((item) => (
                  <Card key={item.relationshipId} className="flex flex-col gap-3 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-hh-text">
                        والد: {item.guardianDisplayName} ({item.guardianMobile})
                      </span>
                      <Badge variant="gold">{item.relationshipType}</Badge>
                    </div>
                    <p className="text-hh-muted">
                      فرزند: {item.minorDisplayName} ({item.minorMobile})
                    </p>
                    {item.kycDocumentPresignedUrl ? (
                      <a
                        href={item.kycDocumentPresignedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-hh-cyan/40 bg-hh-cyan/10 px-3 py-2 text-center font-bold text-hh-cyan underline"
                      >
                        مشاهده لینک موقت ۶۰ دقیقه‌ای مدرک
                      </a>
                    ) : null}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isLoading={actionPending}
                        onClick={() => handleReviewKyc(item.relationshipId, true)}
                        startIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        تایید و امحای فایل
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleReviewKyc(item.relationshipId, false)}
                        startIcon={<XCircle className="h-4 w-4" />}
                      >
                        رد و امحای فایل
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* A04: MATCHES VERIFICATION, DISPUTES & REPORTED MEMORIALS */}
        {activeTab === 'matches' ? (
          <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-extrabold text-hh-text">
                مسابقات آنلاین منتظر تایید اسکرین‌شات
              </h2>
              {pendingMatches.length === 0 ? (
                <p className="text-xs text-hh-muted">مسابقه‌ای در صف تایید نیست.</p>
              ) : (
                pendingMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <span className="hh-tabular font-bold text-hh-cyan">{m.matchCode}</span> —{' '}
                      <span>{m.gameTitle}</span>
                      <p className="hh-tabular mt-1 text-hh-muted">
                        نتیجه ثبت‌شده: {toPersianDigits(m.scoreSide1 ?? 0)} -{' '}
                        {toPersianDigits(m.scoreSide2 ?? 0)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isLoading={actionPending}
                        onClick={() => handleVerifyMatch(m.id, true)}
                      >
                        تایید نتیجه
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleVerifyMatch(m.id, false)}
                      >
                        رد نتیجه
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-extrabold text-hh-text">
                عکس‌های یادگاری مسابقه گزارش‌شده
              </h2>
              {reportedMemorials.length === 0 ? (
                <p className="text-xs text-hh-muted">گزارشی ثبت نشده است.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {reportedMemorials.map((photo) => (
                    <div
                      key={photo.id}
                      className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-hh-text">{photo.caption || 'یادگاری مسابقه'}</p>
                        <p className="hh-tabular text-hh-red">
                          تعداد گزارش: {toPersianDigits(photo.reportCount)}
                        </p>
                        <a
                          href={photo.photoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-hh-cyan underline"
                        >
                          مشاهده تصویر
                        </a>
                      </div>
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          isLoading={actionPending}
                          onClick={() => handleReviewMemorial(photo.matchId, photo.id, true)}
                        >
                          تایید
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={actionPending}
                          onClick={() => handleReviewMemorial(photo.matchId, photo.id, false)}
                        >
                          حذف
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                <ShieldCheck className="h-4 w-4 text-hh-gold" />
                ادعاهای رتبه و مهارت بازیکنان
              </h2>
              {rankClaims.length === 0 ? (
                <p className="text-xs text-hh-muted">ادعایی منتظر تایید نیست.</p>
              ) : (
                rankClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-hh-text">
                        {claim.gameTitle} — سطح ادعایی: {claim.claimedRank || claim.claimedTier}
                      </span>
                      {claim.proofUrl ? (
                        <a
                          href={claim.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ms-3 text-hh-cyan underline"
                        >
                          مشاهده اسکرین‌شات مدرک
                        </a>
                      ) : null}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isLoading={actionPending}
                        onClick={() => handleReviewRankClaim(claim.id, true)}
                      >
                        تایید بج
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleReviewRankClaim(claim.id, false)}
                      >
                        رد
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </Card>
          </div>
        ) : null}

        {/* A05a: MATCH DISPUTES */}
        {activeTab === 'disputes' ? (
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
              <AlertTriangle className="h-4 w-4 text-hh-red" />
              اختلافات مسابقات رسمی و داوری
            </h2>
            {disputes.length === 0 ? (
              <p className="text-xs text-hh-muted">پرونده اختلافی باز نیست.</p>
            ) : (
              disputes.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-hh-text">علت: {d.reason}</span>
                    <p className="hh-tabular mt-1 text-hh-muted">
                      وضعیت: {translateStatus(d.status)} • {formatJalaliDateTime(d.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      isLoading={actionPending}
                      onClick={() => handleResolveMatchDispute(d.id, 'UPHELD_ORIGINAL_RESULT')}
                    >
                      تایید رای قبلی
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={actionPending}
                      onClick={() => handleResolveMatchDispute(d.id, 'REPLAY_MATCH')}
                    >
                      تکرار مسابقه
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      isLoading={actionPending}
                      onClick={() => handleResolveMatchDispute(d.id, 'VOID_MATCH')}
                    >
                      ابطال
                    </Button>
                  </div>
                </div>
              ))
            )}
          </Card>
        ) : null}

        {/* A05b: STORES & ESCROW ORDER DISPUTES */}
        {activeTab === 'claims_stores' ? (
          <div className="flex flex-col gap-5">

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                <Store className="h-4 w-4 text-hh-cyan" />
                داوری اختلاف سفارش‌های امانی فروشگاه
              </h2>
              {storeDisputes.length === 0 ? (
                <p className="text-xs text-hh-muted">سفارش اختلاف‌داری وجود ندارد.</p>
              ) : (
                storeDisputes.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-3 text-xs"
                  >
                    <div>
                      <span className="hh-tabular font-bold text-hh-text">
                        {order.orderNumber} ({order.storeName})
                      </span>
                      <p className="mt-1 text-hh-red">علت اختلاف: {order.disputeReason || '-'}</p>
                      <p className="hh-tabular text-hh-gold">
                        مبلغ امانی: {formatCurrencyIrr(order.totalAmountIrr, { unit: 'IRR' })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleResolveStoreDispute(order.id, 'REFUND_BUYER')}
                      >
                        استرداد کامل به خریدار
                      </Button>
                      <Button
                        size="sm"
                        isLoading={actionPending}
                        onClick={() => handleResolveStoreDispute(order.id, 'RELEASE_TO_MERCHANT')}
                      >
                        آزادسازی برای فروشنده
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-extrabold text-hh-text">مدیریت فروشگاه‌های امانی</h2>
              <div className="flex flex-col gap-2">
                {stores.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-hh-text">{s.name}</span>
                      <Badge variant={s.status === 'ACTIVE' ? 'green' : 'gold'} className="ms-2">
                        {translateStatus(s.status)}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      {s.status !== 'ACTIVE' ? (
                        <Button
                          size="sm"
                          isLoading={actionPending}
                          onClick={() => handleApproveStore(s.id)}
                        >
                          تایید فروشگاه
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={actionPending}
                          onClick={() => handleSuspendStore(s.id)}
                        >
                          تعلیق
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-end gap-2 border-t border-hh-border pt-3">
                <Input
                  label="تایید نسخه قرارداد فروشگاه (Version UUID)"
                  value={contractVersionIdInput}
                  onChange={(e) => setContractVersionIdInput(e.target.value)}
                  placeholder="شناسه نسخه قرارداد..."
                  className="flex-1"
                />
                <Button
                  size="sm"
                  isLoading={actionPending}
                  disabled={!contractVersionIdInput.trim()}
                  onClick={() => handleVerifyStoreContractVersion(contractVersionIdInput)}
                >
                  تایید قرارداد فروشگاه
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </ConsoleShell>
  );
}
