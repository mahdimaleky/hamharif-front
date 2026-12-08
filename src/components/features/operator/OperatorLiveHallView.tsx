'use client';

import { Activity, Clock, Monitor, Power, Wrench } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { OperatorShell } from '@/components/shells/OperatorShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useOperatorLiveHallPage } from '@/hooks/pages/operator/useOperatorLiveHallPage';
import { formatCurrencyIrr, formatJalali, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * O01 — سالن زنده، وضعیت ایستگاه‌ها و برنامه روز اپراتور شعبه (Thin View)
 */
export function OperatorLiveHallView() {
  const {
    activeVenueId,
    activeVenue,
    selectedDate,
    setSelectedDate,
    floorGrid,
    scheduleGrid,
    resources,
    selectedResourceId,
    setSelectedResourceId,
    activeSession,
    activeSessionLoading,
    terminateReason,
    setTerminateReason,
    isLoading,
    statusPending,
    extendPending,
    terminatePending,
    handleUpdateResourceStatus,
    handleExtendActiveSession,
    handleTerminateActiveSession,
  } = useOperatorLiveHallPage();

  return (
    <OperatorShell
      title="سالن زنده و برنامه روز"
      subtitle={activeVenue ? `شعبه فعال: ${activeVenue.venueName}` : 'انتخاب شعبه از منوی بالا'}
    >
      {!activeVenueId ? (
        <EmptyState
          title="شعبه‌ای به این حساب اپراتور متصل نیست"
          description="شعبه فعال بر اساس لیست managedVenues از حساب شما خوانده می‌شود. لطفاً از مدیر مجموعه بخواهید دسترسی شعبه را اختصاص دهد."
        />
      ) : isLoading ? (
        <CardListSkeleton />
      ) : (
        <div className="flex flex-col gap-6">
          {/* 4-Card KPI Strip */}
          {floorGrid ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                label="آماده‌به‌کار بودن سالن"
                value={`${toPersianDigits(floorGrid.operationalReadinessPercentage)}٪`}
                tone="green"
                icon={<Activity className="h-4 w-4 text-hh-green" />}
              />
              <KpiCard
                label="واحدهای فعال"
                value={`${toPersianDigits(floorGrid.activeUnitsCount)} / ${toPersianDigits(floorGrid.totalUnitsCount)}`}
                tone="cyan"
                icon={<Monitor className="h-4 w-4 text-hh-cyan" />}
              />
              <KpiCard
                label="ظرفیت قابل رزرو"
                value={toPersianDigits(floorGrid.bookableUnitsCount)}
                tone="purple"
              />
              <KpiCard
                label="در حال تعمیر / نگهداری"
                value={toPersianDigits(floorGrid.maintenanceUnitsCount)}
                tone="gold"
                icon={<Wrench className="h-4 w-4 text-hh-gold" />}
              />
            </div>
          ) : null}

          {/* Floor Grid Station Cards */}
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-hh-text">
                نقشه زنده ایستگاه‌ها و میزها
              </h2>
              <div className="flex gap-2">
                <Link href={`${ROUTES.OPERATOR_HOME}/check-in`}>
                  <Button size="sm">پذیرش سریع حضوری</Button>
                </Link>
                <Link href={`${ROUTES.OPERATOR_HOME}/scan`}>
                  <Button size="sm" variant="secondary">
                    اسکن QR ورود
                  </Button>
                </Link>
              </div>
            </div>

            {resources.length === 0 ? (
              <EmptyState title="ایستگاهی برای این شعبه ثبت نشده" />
            ) : (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {resources.map((res) => {
                  const isSelected = selectedResourceId === res.id;
                  return (
                    <Card
                      key={res.id}
                      variant="raised"
                      className={`flex flex-col justify-between gap-3 p-4 ${isSelected ? 'border-hh-cyan' : ''
                        }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-hh-text">
                            {res.name} (#{res.resourceNumber})
                          </span>
                          <Badge
                            variant={
                              res.status === 'ACTIVE'
                                ? 'green'
                                : res.status === 'MAINTENANCE'
                                  ? 'gold'
                                  : 'red'
                            }
                          >
                            {res.status === 'ACTIVE'
                              ? 'آماده'
                              : res.status === 'MAINTENANCE'
                                ? 'تعمیر'
                                : 'غیرفعال'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-hh-muted">
                          {res.equipmentType} •{' '}
                          <span className="hh-tabular">
                            {formatCurrencyIrr(res.baseHourlyRateIrr)} / ساعت
                          </span>
                        </p>
                        <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                          واحدهای فعال: {toPersianDigits(res.activeUnits)} از{' '}
                          {toPersianDigits(res.totalUnits)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 border-t border-hh-border/60 pt-2.5">
                        <Button
                          size="sm"
                          variant={isSelected ? 'primary' : 'secondary'}
                          onClick={() => setSelectedResourceId(isSelected ? '' : res.id)}
                        >
                          سانس زنده
                        </Button>
                        {res.status !== 'ACTIVE' ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            isLoading={statusPending}
                            onClick={() => void handleUpdateResourceStatus(res.id, 'ACTIVE')}
                          >
                            فعال‌سازی
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            isLoading={statusPending}
                            onClick={() => void handleUpdateResourceStatus(res.id, 'MAINTENANCE')}
                          >
                            تعمیرات
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Active Resource Session Inspector */}
          {selectedResourceId ? (
            <Card className="border-hh-cyan/50 p-5">
              <div className="flex items-center justify-between border-b border-hh-border pb-3">
                <h3 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Clock className="h-4 w-4 text-hh-cyan" />
                  مدیریت سانس فعال ایستگاه
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedResourceId('')}
                  className="text-xs text-hh-muted hover:text-hh-text"
                >
                  بستن
                </button>
              </div>

              {activeSessionLoading ? (
                <p className="py-4 text-xs text-hh-muted">در حال دریافت اطلاعات سانس...</p>
              ) : !activeSession ? (
                <p className="py-4 text-xs text-hh-muted">
                  هم‌اکنون سانس فعالی روی این ایستگاه در جریان نیست.
                </p>
              ) : (
                <div className="mt-4 flex flex-col gap-3 text-xs">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3">
                      <span className="text-hh-muted">بازیکن / مهمان:</span>
                      <p className="mt-1 font-bold text-hh-text">
                        {activeSession.userName || 'مهمان باجه'}
                      </p>
                    </div>
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3">
                      <span className="text-hh-muted">شروع تا پایان برنامه‌ریزی‌شده:</span>
                      <p className="hh-tabular mt-1 font-bold text-hh-cyan">
                        {formatJalaliDateTime(activeSession.startedAt)} →{' '}
                        {formatJalaliDateTime(activeSession.scheduledEndAt)}
                      </p>
                    </div>
                    <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3">
                      <span className="text-hh-muted">شماره دستگاه / میز:</span>
                      <p className="hh-tabular mt-1 font-bold text-hh-gold">
                        {activeSession.assignedUnitNumber || activeSession.resourceNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={extendPending}
                      onClick={() => void handleExtendActiveSession(30)}
                    >
                      تمدید +۳۰ دقیقه
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={extendPending}
                      onClick={() => void handleExtendActiveSession(60)}
                    >
                      تمدید +۶۰ دقیقه
                    </Button>
                    <div className="flex-1 min-w-[200px]">
                      <Input
                        value={terminateReason}
                        onChange={(e) => setTerminateReason(e.target.value)}
                        placeholder="دلیل اتمام زودهنگام (اختیاری)"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      isLoading={terminatePending}
                      onClick={() => void handleTerminateActiveSession()}
                      startIcon={<Power className="h-4 w-4" />}
                    >
                      پایان سانس
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ) : null}

          {/* Daily Schedule Matrix */}
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-hh-text">برنامه سانس‌های روز</h2>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
            </div>

            {!scheduleGrid || scheduleGrid.resources.length === 0 ? (
              <p className="text-xs text-hh-muted">سانسی برای تاریخ انتخاب‌شده یافت نشد.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {scheduleGrid.resources.map((res) => (
                  <div
                    key={res.resourceId}
                    className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/40 p-3"
                  >
                    <p className="mb-2 text-xs font-bold text-hh-text">
                      {res.resourceName} ({res.resourceNumber})
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {res.slots.map((slot) => (
                        <div
                          key={slot.slotStart}
                          className={`min-w-[130px] shrink-0 rounded-lg border px-2.5 py-2 text-[11px] ${slot.isOccupied
                              ? 'border-hh-gold/40 bg-hh-gold/10 text-hh-gold'
                              : 'border-hh-green/35 bg-hh-green/10 text-hh-green'
                            }`}
                        >
                          <p className="hh-tabular font-bold">
                            {formatJalali(slot.slotStart, 'HH:mm')} -{' '}
                            {formatJalali(slot.slotEnd, 'HH:mm')}
                          </p>
                          <p className="truncate text-[10px] text-hh-text">
                            {slot.gamerName || (slot.isOccupied ? 'اشغال‌شده' : 'آزاد')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </OperatorShell>
  );
}

