'use client';

import {
  Archive,
  ImagePlus,
  MessageCircle,
  Send,
  ShieldAlert,
  Wifi,
  WifiOff,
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
import { useChatPage } from '@/hooks/pages/chat/useChatPage';
import { translateSocketStatus, translateStatus } from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * M32 — چت زنده STOMP روی `/ws/chat` با گارد محتوا و حالت READ_ONLY ۲۴ ساعته (Thin View)
 */
export function ChatView() {
  const {
    currentUserId,
    isAuthenticated,
    wsStatus,
    conversations,
    conversationsLoading,
    activeConversationId,
    activeConversation,
    isReadOnly,
    messages,
    messagesLoading,
    hasOlderMessages,
    isFetchingOlder,
    fetchOlderMessages,
    messageInput,
    setMessageInput,
    guardError,
    pendingAttachmentId,
    clearPendingAttachment,
    isUploading,
    isSending,
    handleSelectConversation,
    handleUploadImage,
    handleSendMessage,
  } = useChatPage();

  return (
    <WorkspaceAwareShell
      requireAuth
      pageTitle="گفتگوهای زنده"
      pageSubtitle="ارتباط مستقیم و ایمن با مجموعه‌ها و حریف‌های مسابقه"
    >
      {!isAuthenticated ? (
        <EmptyState
          title="برای دسترسی به گفتگوها وارد شوید"
          description="چت با مجموعه‌ها و اتاق مسابقه هم‌حریف پس از ورود به حساب کاربری فعال می‌شود."
          actionLabel="ورود به حساب"
          onAction={() => {
            window.location.href = ROUTES.LOGIN;
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-hh-purple" />
              <div>
                <h1 className="text-lg font-extrabold text-hh-text">گفتگوهای زنده</h1>
                <p className="text-xs text-hh-muted">
                  ارتباط مستقیم با مجموعه‌ها و حریف‌های مسابقه با سپر ضدکلاهبرداری هم‌حریف
                </p>
              </div>
            </div>
            <Badge variant={wsStatus === 'CONNECTED' ? 'green' : 'gold'}>
              {wsStatus === 'CONNECTED' ? (
                <span className="flex items-center gap-1">
                  <Wifi className="h-3.5 w-3.5" />
                  متصل و زنده
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <WifiOff className="h-3.5 w-3.5" />
                  {translateSocketStatus(wsStatus)}
                </span>
              )}
            </Badge>
          </Card>

          <div className="grid gap-4 lg:grid-cols-12">
            {/* Conversations List */}
            <Card className="flex flex-col gap-2 p-3 lg:col-span-4">
              <p className="px-2 py-1 text-xs font-bold text-hh-muted">لیست گفتگوها</p>
              {conversationsLoading ? (
                <CardListSkeleton />
              ) : conversations.length === 0 ? (
                <div className="p-4 text-center text-xs text-hh-muted">
                  هنوز گفتگویی ندارید. می‌توانید از صفحه مجموعه‌ها یا مسابقات گفتگو آغاز کنید.
                  <Link href={ROUTES.VENUES} className="mt-2 block text-hh-purple underline">
                    مشاهده مجموعه‌ها
                  </Link>
                </div>
              ) : (
                <div className="flex max-h-[520px] flex-col gap-1.5 overflow-y-auto">
                  {conversations.map((conv) => {
                    const isSelected = conv.id === activeConversationId;
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => handleSelectConversation(conv.id)}
                        className={`flex flex-col gap-1 rounded-[var(--radius-sm)] border p-3 text-start transition ${
                          isSelected
                            ? 'border-hh-purple bg-hh-purple/15'
                            : 'border-hh-border/70 bg-hh-bg/40 hover:border-hh-purple/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-hh-text">
                            {conv.venueName || conv.userDisplayName || 'اتاق مسابقه'}
                          </span>
                          {conv.myUnreadCount > 0 ? (
                            <Badge variant="pink" className="hh-tabular">
                              {toPersianDigits(conv.myUnreadCount)}
                            </Badge>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-hh-muted">
                          <span className="truncate">
                            {conv.lastMessagePreview || 'گفتگو آماده پیام است'}
                          </span>
                          {conv.status === 'READ_ONLY' ? (
                            <Badge variant="neutral">بایگانی</Badge>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Message Thread */}
            <Card className="flex min-h-[540px] flex-col justify-between gap-3 p-4 lg:col-span-8">
              {!activeConversation ? (
                <div className="flex flex-1 items-center justify-center text-sm text-hh-muted">
                  یک گفتگو را از ستون کناری انتخاب کنید.
                </div>
              ) : (
                <>
                  {/* Conversation Header + Security Guard Notice */}
                  <div className="flex flex-col gap-2 border-b border-hh-border pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-hh-text">
                          {activeConversation.venueName ||
                            activeConversation.userDisplayName ||
                            'اتاق گفتگوی مسابقه'}
                        </h2>
                        <p className="text-[11px] text-hh-muted">
                          نوع گفتگو: {activeConversation.conversationType} • موضوع:{' '}
                          {activeConversation.contextType}
                        </p>
                      </div>
                      <Badge variant={isReadOnly ? 'gold' : 'green'}>
                        {activeConversation.status === 'READ_ONLY'
                          ? 'فقط‌خواندنی'
                          : translateStatus(activeConversation.status)}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-hh-cyan/30 bg-hh-cyan/5 px-3 py-2 text-[11px] text-hh-cyan">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      گارد امنیت محتوا: ارسال شماره کارت، شبا (IR)، لینک و شماره تماس مسدود است؛ همه پرداخت‌ها فقط در کیف پول امن هم‌حریف انجام شود.
                    </div>
                  </div>

                  {/* Cursor Scrollable Messages */}
                  <div className="flex max-h-[340px] flex-1 flex-col gap-2.5 overflow-y-auto py-2">
                    {hasOlderMessages ? (
                      <div className="text-center">
                        <Button
                          size="sm"
                          variant="ghost"
                          isLoading={isFetchingOlder}
                          onClick={fetchOlderMessages}
                        >
                          بارگذاری پیام‌های قدیمی‌تر
                        </Button>
                      </div>
                    ) : null}

                    {messagesLoading ? (
                      <CardListSkeleton />
                    ) : messages.length === 0 ? (
                      <p className="py-10 text-center text-xs text-hh-muted">
                        هنوز پیامی رد و بدل نشده است.
                      </p>
                    ) : (
                      messages.map((msg) => {
                        const isMine = msg.senderUserId === currentUserId;
                        const isSystem = msg.messageType === 'SYSTEM_NOTICE' || msg.senderSide === 'SYSTEM';

                        if (isSystem) {
                          return (
                            <div
                              key={msg.id}
                              className="mx-auto max-w-md rounded-full border border-hh-border bg-hh-bg/70 px-4 py-1 text-center text-[11px] text-hh-muted"
                            >
                              {msg.content}
                            </div>
                          );
                        }

                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col gap-1 ${
                              isMine ? 'items-start' : 'items-end'
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-[var(--radius-md)] px-4 py-2.5 text-xs leading-6 ${
                                isMine
                                  ? 'bg-hh-purple/25 text-hh-text'
                                  : 'border border-hh-border bg-hh-raised text-hh-text'
                              }`}
                            >
                              <p className="mb-0.5 text-[10px] font-bold text-hh-cyan">
                                {msg.senderDisplayName}
                              </p>
                              <p className="whitespace-pre-line">{msg.content}</p>
                              {msg.attachments && msg.attachments.length > 0 ? (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {msg.attachments.map((att) => (
                                    <a
                                      key={att.id}
                                      href={att.url || '#'}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[11px] text-hh-gold underline"
                                    >
                                      {att.originalFileName}
                                    </a>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                            <span className="hh-tabular px-1 text-[10px] text-hh-muted">
                              {formatJalaliDateTime(msg.createdAt)}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Composer or READ_ONLY Archive Banner */}
                  {isReadOnly ? (
                    <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 p-3 text-xs text-hh-gold">
                      <Archive className="h-4 w-4 shrink-0" />
                      این گفتگو (اتاق مسابقه پس از ۲۴ ساعت یا مسدودشده) در حالت فقط‌خواندنی قرار دارد و ارسال پیام جدید غیرفعال است.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 border-t border-hh-border pt-3">
                      {guardError ? (
                        <p className="text-xs font-bold text-hh-red">{guardError}</p>
                      ) : null}
                      {pendingAttachmentId ? (
                        <div className="flex items-center justify-between rounded-lg border border-hh-green/40 bg-hh-green/10 px-3 py-1.5 text-xs text-hh-green">
                          <span>فایل پیوست آماده ارسال است</span>
                          <button
                            type="button"
                            onClick={clearPendingAttachment}
                            className="text-hh-red underline"
                          >
                            حذف
                          </button>
                        </div>
                      ) : null}

                      <div className="flex items-center gap-2">
                        <label className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface text-hh-muted hover:border-hh-purple hover:text-hh-text">
                          <ImagePlus className="h-4 w-4" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleUploadImage(file);
                            }}
                          />
                        </label>
                        <div className="flex-1">
                          <Input
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            placeholder="پیام خود را بنویسید (بدون شماره کارت یا لینک)..."
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                void handleSendMessage();
                              }
                            }}
                          />
                        </div>
                        <Button
                          isLoading={isSending}
                          disabled={!messageInput.trim()}
                          onClick={() => void handleSendMessage()}
                          startIcon={<Send className="h-4 w-4" />}
                        >
                          ارسال
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>
          </div>
        </div>
      )}
    </WorkspaceAwareShell>
  );
}
