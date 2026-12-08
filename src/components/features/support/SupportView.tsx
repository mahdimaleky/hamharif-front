'use client';

import {
  CheckCircle2,
  LifeBuoy,
  Paperclip,
  Plus,
  Send,
  Star,
} from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { WorkspaceAwareShell } from '@/components/shells/WorkspaceAwareShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import {
  TICKET_CATEGORY_LABELS,
  useSupportPage,
} from '@/hooks/pages/support/useSupportPage';
import { translateStatus } from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { TicketCategoryEnum, TicketPriorityEnum } from '@/types';

/**
 * M33 — مرکز پشتیبانی، ثبت و پیگیری تیکت و امتیاز رضایت (Thin View)
 */
export function SupportView() {
  const {
    isAuthenticated,
    tickets,
    ticketsLoading,
    activeTicketId,
    setSelectedTicketId,
    ticketDetail,
    detailLoading,
    publicMessages,
    isNewTicketOpen,
    setIsNewTicketOpen,
    subject,
    setSubject,
    category,
    setCategory,
    priority,
    setPriority,
    body,
    setBody,
    attachmentIds,
    isUploading,
    formError,
    createPending,
    replyBody,
    setReplyBody,
    replyPending,
    closePending,
    ratingValue,
    setRatingValue,
    ratingFeedback,
    setRatingFeedback,
    ratePending,
    handleUploadAttachment,
    handleCreateTicket,
    handleReplyTicket,
    handleCloseTicket,
    handleRateTicket,
  } = useSupportPage();

  return (
    <WorkspaceAwareShell
      pageTitle="مرکز راهنما و تیکتینگ پشتیبانی"
      pageSubtitle="ثبت تیکت، پیگیری پاسخ کارشناسان و ارزیابی کیفیت پشتیبانی"
    >
      <div className="flex flex-col gap-6">
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <Badge variant="cyan">پشتیبانی هم‌حریف</Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
              مرکز راهنما و تیکتینگ پشتیبانی
            </h1>
            <p className="mt-1 text-xs leading-6 text-hh-muted">
              پاسخگویی سریع به اختلافات رزرو، کیف پول، داوری مسابقات و سفارش‌های فروشگاه امانی.
            </p>
          </div>
          {isAuthenticated ? (
            <Button
              onClick={() => setIsNewTicketOpen((v) => !v)}
              startIcon={<Plus className="h-4 w-4" />}
            >
              ثبت تیکت جدید
            </Button>
          ) : (
            <Link href={`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.SUPPORT)}`}>
              <Button>ورود برای ثبت تیکت</Button>
            </Link>
          )}
        </Card>

        {/* Public Quick FAQ for Guests & Users */}
        <div className="grid gap-3 sm:grid-cols-3">
          <Card variant="raised" className="p-4 text-xs leading-6">
            <p className="font-bold text-hh-cyan">قوانین قفل ۱۰ دقیقه‌ای و لغو رزرو</p>
            <p className="mt-1 text-hh-muted">
              پس از انتخاب سانس، صندلی تا ۱۰ دقیقه قفل می‌شود. لغو تا ۲ ساعت پیش از شروع بدون جریمه یا طبق تعرفه سالن به کیف پول برمی‌گردد.
            </p>
          </Card>
          <Card variant="raised" className="p-4 text-xs leading-6">
            <p className="font-bold text-hh-gold">حفاظت امانی فروشگاه (۴۸ ساعته)</p>
            <p className="mt-1 text-hh-muted">
              وجوه فروشگاه تا ۴۸ ساعت پس از ثبت تحویل در حساب امانی می‌ماند و در صورت ثبت تیکت اختلاف خرید تا رای داور آزاد نمی‌شود.
            </p>
          </Card>
          <Card variant="raised" className="p-4 text-xs leading-6">
            <p className="font-bold text-hh-green">اعتراض ۲۴ ساعته داوری</p>
            <p className="mt-1 text-hh-muted">
              برای مسابقات رسمی تا ۲۴ ساعت پس از ثبت نتیجه امکان ثبت اعتراض به همراه مدرک وجود دارد.
            </p>
          </Card>
        </div>

        {/* Create Ticket Panel */}
        {isAuthenticated && isNewTicketOpen ? (
          <Card className="flex flex-col gap-4 border-hh-purple/50 p-5">
            <h2 className="text-base font-extrabold text-hh-text">ارسال تیکت پشتیبانی جدید</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">دسته‌بندی موضوع</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TicketCategoryEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text focus:border-hh-purple focus:outline-none"
                >
                  {(Object.keys(TICKET_CATEGORY_LABELS) as TicketCategoryEnum[]).map((key) => (
                    <option key={key} value={key}>
                      {TICKET_CATEGORY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">اولویت</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriorityEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text focus:border-hh-purple focus:outline-none"
                >
                  <option value="LOW">عادی</option>
                  <option value="MEDIUM">متوسط</option>
                  <option value="HIGH">بالا</option>
                  <option value="URGENT">فوری</option>
                </select>
              </div>
            </div>

            <Input
              label="عنوان تیکت"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثلاً تاخیر در ارسال سفارش فروشگاه یا اصلاح امتیاز مسابقه"
            />

            <div>
              <label className="mb-1.5 block text-xs font-bold text-hh-text">شرح کامل درخواست</label>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="شماره رزرو، سفارش یا مسابقه و جزئیات کامل را بنویسید..."
                className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg p-3 text-sm text-hh-text placeholder:text-hh-muted focus:border-hh-purple focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface px-3 py-2 text-xs text-hh-text hover:border-hh-purple">
                <Paperclip className="h-4 w-4 text-hh-cyan" />
                <span>
                  {isUploading
                    ? 'در حال آپلود فایل...'
                    : `پیوست مدرک (${toPersianDigits(attachmentIds.length)} فایل)`}
                </span>
                <input
                  type="file"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadAttachment(file);
                  }}
                />
              </label>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setIsNewTicketOpen(false)}>
                  انصراف
                </Button>
                <Button isLoading={createPending} onClick={() => void handleCreateTicket()}>
                  ثبت و ارسال تیکت
                </Button>
              </div>
            </div>

            {formError ? <p className="text-xs font-medium text-hh-red">{formError}</p> : null}
          </Card>
        ) : null}

        {/* Authenticated Ticket Workspace */}
        {isAuthenticated ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="flex flex-col gap-2 p-3 lg:col-span-4">
              <p className="px-2 py-1 text-xs font-bold text-hh-muted">تیکت‌های من</p>
              {ticketsLoading ? (
                <CardListSkeleton />
              ) : tickets.length === 0 ? (
                <div className="p-4 text-center text-xs text-hh-muted">
                  هنوز تیکت پشتیبانی ثبت نکرده‌اید.
                </div>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`flex flex-col gap-1 rounded-[var(--radius-sm)] border p-3 text-start transition ${
                      t.id === activeTicketId
                        ? 'border-hh-purple bg-hh-purple/15'
                        : 'border-hh-border/70 bg-hh-bg/40 hover:border-hh-purple/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="hh-tabular text-[11px] font-bold text-hh-cyan">
                        #{t.ticketNumber}
                      </span>
                      <Badge variant={t.status === 'CLOSED' || t.status === 'RESOLVED' ? 'green' : 'gold'}>
                        {translateStatus(t.status)}
                      </Badge>
                    </div>
                    <span className="truncate text-sm font-bold text-hh-text">{t.subject}</span>
                    <span className="text-[11px] text-hh-muted">
                      {TICKET_CATEGORY_LABELS[t.category]}
                    </span>
                  </button>
                ))
              )}
            </Card>

            <Card className="flex min-h-[420px] flex-col justify-between gap-4 p-5 lg:col-span-8">
              {detailLoading ? (
                <CardListSkeleton />
              ) : !ticketDetail ? (
                <EmptyState
                  icon={<LifeBuoy className="h-8 w-8 text-hh-cyan" />}
                  title="تیکتی انتخاب نشده است"
                  description="یک تیکت را از فهرست انتخاب کنید یا تیکت جدید ثبت نمایید."
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hh-border pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="cyan" className="hh-tabular">
                          #{ticketDetail.ticketNumber}
                        </Badge>
                        <h2 className="text-base font-extrabold text-hh-text">
                          {ticketDetail.subject}
                        </h2>
                      </div>
                      <p className="mt-1 text-xs text-hh-muted">
                        دسته: {TICKET_CATEGORY_LABELS[ticketDetail.category]} •{' '}
                        <span className="hh-tabular">
                          {formatJalaliDateTime(ticketDetail.createdAt)}
                        </span>
                      </p>
                    </div>
                    {ticketDetail.status !== 'CLOSED' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={closePending}
                        onClick={() => void handleCloseTicket()}
                        startIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        بستن تیکت
                      </Button>
                    ) : null}
                  </div>

                  <div className="flex max-h-[300px] flex-col gap-2.5 overflow-y-auto">
                    {publicMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-[var(--radius-sm)] border p-3 text-xs leading-6 ${
                          msg.senderType === 'ADMIN'
                            ? 'border-hh-cyan/40 bg-hh-cyan/10'
                            : 'border-hh-border bg-hh-bg/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-hh-text">
                            {msg.senderDisplayName}
                            {msg.senderType === 'ADMIN' ? ' (کارشناس هم‌حریف)' : ''}
                          </span>
                          <span className="hh-tabular text-[10px] text-hh-muted">
                            {formatJalaliDateTime(msg.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-line text-hh-text">{msg.body}</p>
                      </div>
                    ))}
                  </div>

                  {ticketDetail.status !== 'CLOSED' ? (
                    <div className="flex items-center gap-2 border-t border-hh-border pt-3">
                      <div className="flex-1">
                        <Input
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          placeholder="پاسخ جدید را بنویسید..."
                        />
                      </div>
                      <Button
                        isLoading={replyPending}
                        disabled={!replyBody.trim()}
                        onClick={() => void handleReplyTicket()}
                        startIcon={<Send className="h-4 w-4" />}
                      >
                        ارسال
                      </Button>
                    </div>
                  ) : !ticketDetail.satisfactionRating ? (
                    <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-gold/30 bg-hh-gold/10 p-3 text-xs">
                      <p className="font-bold text-hh-gold">ارزیابی کیفیت پاسخگویی پشتیبانی</p>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingValue(star)}
                            className={`hh-tabular flex items-center gap-1 rounded-lg border px-2.5 py-1 ${
                              ratingValue >= star
                                ? 'border-hh-gold bg-hh-gold/20 text-hh-gold'
                                : 'border-hh-border text-hh-muted'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" />
                            {toPersianDigits(star)}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Input
                            value={ratingFeedback}
                            onChange={(e) => setRatingFeedback(e.target.value)}
                            placeholder="نظر تکمیلی درباره پشتیبانی (اختیاری)"
                          />
                        </div>
                        <Button
                          size="sm"
                          isLoading={ratePending}
                          onClick={() => void handleRateTicket()}
                        >
                          ثبت امتیاز
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </Card>
          </div>
        ) : null}
      </div>
    </WorkspaceAwareShell>
  );
}
