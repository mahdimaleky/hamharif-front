'use client';

import { MessageSquare, Shield, Star, Trash2, UserPlus } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useVenueOwnerStaffPage } from '@/hooks/pages/venue/useVenueOwnerStaffPage';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { OperatorRoleEnum } from '@/types';

import { VENUE_CONSOLE_NAV } from './venue-nav';

/**
 * V03 — مدیریت پرسنل، نقش‌های باجه و پاسخ به نظرات بازیکنان (Thin View)
 */
export function VenueOwnerStaffView() {
  const {
    myVenues,
    effectiveVenueId,
    switchVenue,
    operators,
    reviews,
    isLoading,
    newOperatorUserId,
    setNewOperatorUserId,
    newOperatorRole,
    setNewOperatorRole,
    assignPending,
    handleAssignOperator,
    handleRemoveOperator,
    replyingReviewId,
    setReplyingReviewId,
    replyText,
    setReplyText,
    replyPending,
    handleReplyReview,
  } = useVenueOwnerStaffPage();

  return (
    <ConsoleShell
      consoleTitle="پنل مالک مجموعه"
      roleHeaderLabel="مالک مجموعه"
      pageTitle="پرسنل شعبه و نظرات بازیکنان"
      pageSubtitle="انتساب اپراتور، صندوقدار و داور رسمی به شعبه و پاسخگویی به امتیازات ثبت‌شده"
      navItems={VENUE_CONSOLE_NAV}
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
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Operators Panel */}
            <Card className="flex flex-col gap-4 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <UserPlus className="h-4 w-4 text-hh-cyan" />
                انتساب اپراتور / داور جدید
              </h2>
              <Input
                label="شناسه کاربر (UUID)"
                value={newOperatorUserId}
                onChange={(e) => setNewOperatorUserId(e.target.value)}
                placeholder="شناسه کاربر هم‌حریف"
              />
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">نقش عملیاتی در شعبه</label>
                <select
                  value={newOperatorRole}
                  onChange={(e) => setNewOperatorRole(e.target.value as OperatorRoleEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="VENUE_OPERATOR">اپراتور و صندوقدار باجه</option>
                  <option value="VENUE_REFEREE">داور رسمی مسابقات</option>
                  <option value="VENUE_MANAGER">مدیر داخلی شعبه</option>
                </select>
              </div>
              <Button isLoading={assignPending} onClick={() => void handleAssignOperator()}>
                ثبت دسترسی پرسنل
              </Button>

              <div className="border-t border-hh-border pt-3">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-hh-text">
                  <Shield className="h-3.5 w-3.5 text-hh-purple" />
                  پرسنل فعلی شعبه ({toPersianDigits(operators.length)})
                </h3>
                {operators.length === 0 ? (
                  <p className="text-xs text-hh-muted">اپراتوری اختصاص داده نشده است.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {operators.map((op) => (
                      <div
                        key={op.id}
                        className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="hh-tabular font-bold text-hh-text">{op.userId}</p>
                          <Badge variant={op.isActive ? 'green' : 'neutral'}>{op.role}</Badge>
                        </div>
                        <button
                          type="button"
                          aria-label="حذف اپراتور"
                          onClick={() => handleRemoveOperator(op.id)}
                          className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Reviews Reply */}
            <Card className="flex flex-col gap-4 p-5 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <MessageSquare className="h-4 w-4 text-hh-gold" />
                نظرات بازیکنان و پاسخ مدیریت
              </h2>
              {reviews.length === 0 ? (
                <EmptyState title="نظری برای این شعبه ثبت نشده است" />
              ) : (
                <div className="flex flex-col gap-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="hh-tabular flex items-center gap-1 font-bold text-hh-gold">
                          <Star className="h-3.5 w-3.5" />
                          {toPersianDigits(rev.overallRating.toFixed(1))} از ۵
                        </span>
                        <span className="hh-tabular text-[11px] text-hh-muted">
                          {formatJalaliDateTime(rev.createdAt)}
                        </span>
                      </div>
                      {rev.comment ? (
                        <p className="mt-2 leading-6 text-hh-text">{rev.comment}</p>
                      ) : null}
                      {rev.venueReply ? (
                        <div className="mt-2 rounded-lg border border-hh-cyan/30 bg-hh-cyan/10 p-2.5 text-hh-cyan">
                          پاسخ شما: {rev.venueReply}
                        </div>
                      ) : replyingReviewId === rev.id ? (
                        <div className="mt-3 flex gap-2">
                          <div className="flex-1">
                            <Input
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="متن پاسخ محترمانه مجموعه..."
                            />
                          </div>
                          <Button
                            size="sm"
                            isLoading={replyPending}
                            onClick={() => void handleReplyReview()}
                          >
                            ثبت پاسخ
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="mt-2"
                          onClick={() => setReplyingReviewId(rev.id)}
                        >
                          پاسخ به نظر
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </ConsoleShell>
  );
}

