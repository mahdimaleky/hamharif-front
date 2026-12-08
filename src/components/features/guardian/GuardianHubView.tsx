'use client';

import {
  Activity,
  CheckCircle2,
  Flame,
  HeartPulse,
  Lock,
  ShieldCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';

import { GuardianConsentModal } from '@/components/modals/GuardianConsentModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  RELATIONSHIP_TYPE_LABELS,
  useGuardianHubPage,
} from '@/hooks/pages/guardian/useGuardianHubPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { RelationshipTypeEnum } from '@/types';

/**
 * G01–G04 — هاب والدین، سلامت تفریح، کارتابل تایید رزرو و کنترل‌های امنیتی (Thin View)
 */
export function GuardianHubView() {
  const {
    activeTab,
    setActiveTab,
    children,
    effectiveRelationshipId,
    setSelectedRelationshipId,
    activeChildSummary,
    digest,
    pendingApprovals,
    isLoading,
    minorMobileOrUsername,
    setMinorMobileOrUsername,
    relationshipType,
    setRelationshipType,
    linkError,
    linkPending,
    handleLinkMinor,
    consentModalRelationship,
    setConsentModalRelationship,
    openVerificationForChild,
    weeklySpendingCapToman,
    setWeeklySpendingCapToman,
    weeklySpendingCapIrrPreview,
    weeklyPlayTimeMinutesLimit,
    setWeeklyPlayTimeMinutesLimit,
    restrictToFamilyApprovedVenues,
    setRestrictToFamilyApprovedVenues,
    requireGuardianBookingApproval,
    setRequireGuardianBookingApproval,
    realTimeSmsAlertsEnabled,
    setRealTimeSmsAlertsEnabled,
    saveSafetyPending,
    handleSaveSafetyControls,
    rejectingApprovalId,
    setRejectingApprovalId,
    rejectionReason,
    setRejectionReason,
    decidePending,
    handleApproveBooking,
    handleRejectBooking,
  } = useGuardianHubPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-6">
        <section className="rounded-[var(--radius-lg)] border border-hh-green/35 bg-gradient-to-l from-hh-surface via-hh-raised/90 to-hh-bg p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="green">هاب آرامش خانواده</Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
                هاب والدین و پایش سلامت تفریح
              </h1>
              <p className="mt-1 text-xs leading-6 text-hh-muted">
                تعادل فعالیت دیجیتال و ورزش فیزیکی، کنترل بودجه و تایید پیش از پرداخت رزرو نوجوانان در سالن‌های تاییدشده خانواده.
              </p>
            </div>
            <Badge variant="cyan" className="hh-tabular">
              {toPersianDigits(pendingApprovals.length)} درخواست در انتظار تایید
            </Badge>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-[var(--radius-sm)] border border-hh-green/35 bg-hh-green/10 px-3.5 py-2.5 text-xs text-hh-green">
            <Flame className="h-4 w-4 shrink-0" />
            تضمین محرمانگی هم‌حریف: تمامی مدارک احراز سرپرستی (KYC) بلافاصله پس از بررسی ادمین به صورت فیزیکی و دائمی از سرور امحا می‌شوند.
          </div>
        </section>

        {/* Sub-tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-hh-border pb-2">
          {[
            { id: 'overview', label: 'فرزندان و اتصال والد' },
            { id: 'digest', label: 'سلامت تفریح و گزارش هفتگی' },
            {
              id: 'approvals',
              label: `کارتابل تایید رزرو (${toPersianDigits(pendingApprovals.length)})`,
            },
            { id: 'safety', label: 'محدودیت و قفل سالن' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as 'overview' | 'digest' | 'approvals' | 'safety')
              }
              className={`whitespace-nowrap rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === tab.id
                  ? 'bg-hh-raised text-hh-green'
                  : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Child Selector Rail */}
        {children.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {children.map((item) => {
              const selected = item.child.relationshipId === effectiveRelationshipId;
              return (
                <button
                  key={item.child.relationshipId}
                  type="button"
                  onClick={() => setSelectedRelationshipId(item.child.relationshipId)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${selected
                      ? 'border-hh-green bg-hh-green/15 text-hh-text'
                      : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text'
                    }`}
                >
                  <span>{item.child.displayName}</span>
                  <Badge variant={item.child.consentStatus === 'VERIFIED' ? 'green' : 'gold'}>
                    {item.child.consentStatus === 'VERIFIED' ? 'تاییدشده' : 'در انتظار احراز'}
                  </Badge>
                </button>
              );
            })}
          </div>
        ) : null}

        {isLoading ? <CardListSkeleton /> : null}

        {/* TAB 1: LINK MINOR & OVERVIEW (G01) */}
        {activeTab === 'overview' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-4 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <UserPlus className="h-5 w-5 text-hh-green" />
                اتصال حساب فرزند
              </h2>
              <p className="text-xs leading-6 text-hh-muted">
                شماره موبایل یا نام کاربری فرزند خود را ثبت کنید تا کد تایید پیامکی ۵ رقمی ارسال شود و سپس مدرک سرپرستی را با امحای خودکار بارگذاری نمایید.
              </p>

              <Input
                label="شماره موبایل یا نام کاربری فرزند"
                value={minorMobileOrUsername}
                onChange={(e) => setMinorMobileOrUsername(e.target.value)}
                placeholder="۰۹۱۲... یا نام کاربری"
              />

              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">نسبت خانوادگی</label>
                <select
                  value={relationshipType}
                  onChange={(e) => setRelationshipType(e.target.value as RelationshipTypeEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text focus:border-hh-green focus:outline-none"
                >
                  {(Object.keys(RELATIONSHIP_TYPE_LABELS) as RelationshipTypeEnum[]).map((key) => (
                    <option key={key} value={key}>
                      {RELATIONSHIP_TYPE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              {linkError ? <p className="text-xs font-bold text-hh-red">{linkError}</p> : null}

              <Button
                fullWidth
                isLoading={linkPending}
                onClick={() => void handleLinkMinor()}
                startIcon={<UserPlus className="h-4 w-4" />}
              >
                ارسال درخواست اتصال و کد تایید پیامکی
              </Button>
            </Card>

            <Card className="flex flex-col gap-4 p-5 lg:col-span-7">
              {!activeChildSummary ? (
                <EmptyState
                  title="هنوز فرزندی به حساب شما متصل نشده"
                  description="از فرم کناری درخواست اتصال حساب فرزند را ثبت کنید."
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hh-border pb-3">
                    <div>
                      <h2 className="text-base font-extrabold text-hh-text">
                        {activeChildSummary.child.displayName} (@{activeChildSummary.child.username})
                      </h2>
                      <p className="mt-0.5 text-xs text-hh-muted">
                        نسبت: {RELATIONSHIP_TYPE_LABELS[activeChildSummary.child.relationshipType]}
                        {activeChildSummary.child.age
                          ? ` • ${toPersianDigits(activeChildSummary.child.age)} سال`
                          : ''}
                      </p>
                    </div>
                    {activeChildSummary.child.consentStatus !== 'VERIFIED' ? (
                      <Button size="sm" onClick={openVerificationForChild}>
                        تکمیل کد پیامکی و مدرک احراز
                      </Button>
                    ) : (
                      <Badge variant="green">
                        <ShieldCheck className="me-1 inline h-3.5 w-3.5" />
                        اتصال تاییدشده
                      </Badge>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5">
                      <p className="text-xs text-hh-muted">ساعت بازی این هفته (دیجیتال / ورزشی)</p>
                      <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-cyan">
                        {toPersianDigits(activeChildSummary.totalPlayHoursThisWeek.toFixed(1))} ساعت
                      </p>
                      <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                        دیجیتال: {toPersianDigits(activeChildSummary.digitalGamingHoursThisWeek.toFixed(1))} • فیزیکی:{' '}
                        {toPersianDigits(activeChildSummary.physicalSportsHoursThisWeek.toFixed(1))}
                      </p>
                    </div>

                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5">
                      <p className="text-xs text-hh-muted">هزینه تفریح این هفته</p>
                      <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-gold">
                        {formatCurrencyIrr(activeChildSummary.totalSpendIrrThisWeek)}
                      </p>
                      <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                        مصرف از سقف:{' '}
                        {toPersianDigits(activeChildSummary.budgetUtilizationPercent.toFixed(0))}٪
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-xs font-bold text-hh-text">آخرین ورودهای ثبت‌شده در سالن‌ها</h3>
                    {activeChildSummary.recentCheckIns.length === 0 ? (
                      <p className="text-xs text-hh-muted">ورودی در این هفته ثبت نشده است.</p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {activeChildSummary.recentCheckIns.map((ci) => (
                          <div
                            key={ci.bookingId}
                            className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/50 px-3 py-2 text-xs"
                          >
                            <div>
                              <p className="font-bold text-hh-text">
                                {ci.venueName} — {ci.resourceName}
                              </p>
                              <p className="hh-tabular text-[11px] text-hh-muted">
                                {formatJalaliDateTime(ci.checkedInAt)}
                              </p>
                            </div>
                            <Badge variant={ci.physicalSport ? 'green' : 'purple'}>
                              {ci.physicalSport ? 'ورزش فیزیکی' : 'گیمینگ'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </Card>
          </div>
        ) : null}

        {/* TAB 2: HEALTHY PLAY DIGEST (G02) */}
        {activeTab === 'digest' ? (
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <HeartPulse className="h-5 w-5 text-hh-green" />
                گزارش هفتگی تعادل تفریح
              </h2>
              {digest ? (
                <span className="hh-tabular text-xs text-hh-muted">
                  دوره: {digest.periodStartDate} تا {digest.periodEndDate}
                </span>
              ) : null}
            </div>

            {!digest || digest.children.length === 0 ? (
              <EmptyState
                title="گزارشی برای نمایش وجود ندارد"
                description="پس از تایید اتصال فرزند و اولین فعالیت، نمودار تعادل تفریح نمایش داده می‌شود."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {digest.children.map((item) => {
                  const total = Math.max(0.1, item.digitalHours + item.physicalHours);
                  const physicalPct = Math.round((item.physicalHours / total) * 100);
                  return (
                    <Card key={item.childDisplayName} variant="raised" className="flex flex-col gap-3 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-hh-text">
                          {item.childDisplayName}
                        </span>
                        <Badge
                          variant={
                            item.complianceStatus === 'WARNING_OVERPLAY' ? 'red' : 'green'
                          }
                        >
                          {item.balancedLifestyle ? 'سبک زندگی متعادل' : translateStatus(item.complianceStatus)}
                        </Badge>
                      </div>
                      <p className="text-xs leading-6 text-hh-muted">{item.highlightMessage}</p>
                      <div className="flex justify-between text-xs">
                        <span className="hh-tabular text-hh-purple">
                          گیمینگ دیجیتال: {toPersianDigits(item.digitalHours.toFixed(1))} ساعت
                        </span>
                        <span className="hh-tabular text-hh-green">
                          ورزش سالنی: {toPersianDigits(item.physicalHours.toFixed(1))} ساعت
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-hh-purple/40">
                        <div
                          className="h-full bg-hh-green"
                          style={{ width: `${physicalPct}%` }}
                        />
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>
        ) : null}

        {/* TAB 3: PENDING BOOKING APPROVALS (G03) */}
        {activeTab === 'approvals' ? (
          pendingApprovals.length === 0 ? (
            <EmptyState
              title="درخواست رزرو معلقی وجود ندارد"
              description="هنگامی که فرزند درخواست رزرو جدید ثبت کند، پیش از کسر وجه اینجا برای تایید شما نمایش داده می‌شود."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {pendingApprovals.map((approval) => (
                <Card key={approval.approvalId} className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-hh-text">
                          {approval.childDisplayName}
                        </span>
                        <Badge variant={approval.status === 'PENDING' ? 'gold' : 'green'}>
                          {translateStatus(approval.status)}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-hh-muted">
                        {approval.venueName} — {approval.resourceName} • شماره{' '}
                        <span className="hh-tabular">{approval.bookingNumber}</span>
                      </p>
                      <p className="hh-tabular mt-1 text-xs text-hh-cyan">
                        زمان سانس: {formatJalaliDateTime(approval.slotStart)}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="hh-tabular text-base font-extrabold text-hh-gold">
                        {formatCurrencyIrr(approval.payableAmountIrr)}
                      </p>
                      <p className="hh-tabular text-[11px] text-hh-muted">
                        {formatCurrencyIrr(approval.payableAmountIrr, { unit: 'IRR' })}
                      </p>
                    </div>
                  </div>

                  {rejectingApprovalId === approval.approvalId ? (
                    <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-bg/70 p-3">
                      <Input
                        label="علت مخالفت (اختیاری)"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="مثلاً ساعت دیر است یا تکالیف باقی مانده..."
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={decidePending}
                          onClick={() => void handleRejectBooking()}
                        >
                          ثبت رد رزرو
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRejectingApprovalId(null)}
                        >
                          انصراف
                        </Button>
                      </div>
                    </div>
                  ) : approval.status === 'PENDING' ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isLoading={decidePending}
                        onClick={() => void handleApproveBooking(approval.approvalId)}
                        startIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        تایید و اجازه پرداخت
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setRejectingApprovalId(approval.approvalId)}
                        startIcon={<XCircle className="h-4 w-4" />}
                      >
                        رد درخواست
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))}
            </div>
          )
        ) : null}

        {/* TAB 4: SAFETY CONTROLS (G04) */}
        {activeTab === 'safety' ? (
          !activeChildSummary ? (
            <EmptyState
              title="فرزندی انتخاب نشده"
              description="ابتدا یک فرزند را متصل و انتخاب کنید تا تنظیمات سقف بودجه و قفل سالن فعال شود."
            />
          ) : (
            <Card className="flex flex-col gap-4 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Lock className="h-5 w-5 text-hh-purple" />
                تنظیمات کنترل هزینه و زمان ({activeChildSummary.child.displayName})
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Input
                    label="سقف بودجه هفتگی (تومان)"
                    type="number"
                    value={weeklySpendingCapToman}
                    onChange={(e) => setWeeklySpendingCapToman(e.target.value)}
                  />
                  <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                    معادل ارسالی به API:{' '}
                    {formatCurrencyIrr(weeklySpendingCapIrrPreview, { unit: 'IRR' })}
                  </p>
                </div>

                <div>
                  <Input
                    label="سقف زمان بازی هفتگی (دقیقه)"
                    type="number"
                    value={weeklyPlayTimeMinutesLimit}
                    onChange={(e) => setWeeklyPlayTimeMinutesLimit(e.target.value)}
                  />
                  <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                    معادل {toPersianDigits((Number(weeklyPlayTimeMinutesLimit || 0) / 60).toFixed(1))} ساعت در هفته
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-4 text-xs">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-hh-text">قفل سالن‌های دارای نشان خانواده</p>
                    <p className="text-hh-muted">
                      امکان رزرو فقط در مجموعه‌های تاییدشده خانواده (`isFamilyApproved = true`)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={restrictToFamilyApprovedVenues}
                    onChange={(e) => setRestrictToFamilyApprovedVenues(e.target.checked)}
                    className="h-4 w-4 accent-hh-green"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-hh-border/60 pt-3">
                  <div>
                    <p className="font-bold text-hh-text">الزام تایید والد پیش از پرداخت رزرو</p>
                    <p className="text-hh-muted">
                      تمام رزروهای فرزند ابتدا به کارتابل تایید شما ارسال می‌شوند.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={requireGuardianBookingApproval}
                    onChange={(e) => setRequireGuardianBookingApproval(e.target.checked)}
                    className="h-4 w-4 accent-hh-green"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-hh-border/60 pt-3">
                  <div>
                    <p className="font-bold text-hh-text">پیامک لحظه‌ای ورود به سالن</p>
                    <p className="text-hh-muted">
                      به‌محض اسکن بارکد QR در باجه مجموعه، پیامک ورود برایتان ارسال می‌شود.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={realTimeSmsAlertsEnabled}
                    onChange={(e) => setRealTimeSmsAlertsEnabled(e.target.checked)}
                    className="h-4 w-4 accent-hh-green"
                  />
                </label>
              </div>

              <Button
                isLoading={saveSafetyPending}
                onClick={() => void handleSaveSafetyControls()}
                startIcon={<Activity className="h-4 w-4" />}
              >
                ذخیره تنظیمات ایمنی و سقف بودجه
              </Button>
            </Card>
          )
        ) : null}
      </div>

      <GuardianConsentModal
        relationship={consentModalRelationship}
        onClose={() => setConsentModalRelationship(null)}
      />
    </PlayerShell>
  );
}

