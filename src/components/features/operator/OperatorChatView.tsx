'use client';

import { Ban, MessageCircle, Send, Wifi, WifiOff } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { OperatorShell } from '@/components/shells/OperatorShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useOperatorChatPage } from '@/hooks/pages/operator/useOperatorChatPage';
import { translateStatus } from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * O05 — صندوق گفتگوی زنده شعبه و پاسخگویی با نقش مجموعه (Thin View)
 */
export function OperatorChatView() {
  const {
    activeVenueId,
    activeVenue,
    wsStatus,
    conversations,
    isLoading,
    activeConversationId,
    activeConversation,
    isReadOnly,
    messages,
    hasOlderMessages,
    isFetchingOlder,
    fetchOlderMessages,
    messageInput,
    setMessageInput,
    guardError,
    isSending,
    blockPending,
    handleSelectConversation,
    handleSendVenueReply,
    handleToggleBlock,
  } = useOperatorChatPage();

  return (
    <OperatorShell
      title="پیام‌های مشتریان شعبه"
      subtitle={activeVenue ? `پاسخگویی زنده با هویت ${activeVenue.venueName}` : 'انتخاب شعبه'}
    >
      {!activeVenueId ? (
        <EmptyState title="شعبه‌ای انتخاب نشده است" />
      ) : isLoading ? (
        <CardListSkeleton />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="flex flex-col gap-2 p-3 lg:col-span-4">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="flex items-center gap-1.5 text-xs font-bold text-hh-text">
                <MessageCircle className="h-4 w-4 text-hh-purple" />
                گفتگوهای شعبه
              </span>
              <Badge variant={wsStatus === 'CONNECTED' ? 'green' : 'gold'}>
                {wsStatus === 'CONNECTED' ? (
                  <Wifi className="h-3 w-3" />
                ) : (
                  <WifiOff className="h-3 w-3" />
                )}
              </Badge>
            </div>
            {conversations.length === 0 ? (
              <p className="p-4 text-center text-xs text-hh-muted">
                پیامی از بازیکنان برای این شعبه ثبت نشده است.
              </p>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleSelectConversation(conv.id)}
                  className={`flex flex-col gap-1 rounded-[var(--radius-sm)] border p-3 text-start text-xs ${
                    conv.id === activeConversationId
                      ? 'border-hh-purple bg-hh-purple/15'
                      : 'border-hh-border/70 bg-hh-bg/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-hh-text">
                      {conv.userDisplayName || 'بازیکن هم‌حریف'}
                    </span>
                    {conv.venueUnreadCount > 0 ? (
                      <Badge variant="pink" className="hh-tabular">
                        {toPersianDigits(conv.venueUnreadCount)}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="truncate text-[11px] text-hh-muted">
                    {conv.lastMessagePreview || conv.contextType}
                  </p>
                </button>
              ))
            )}
          </Card>

          <Card className="flex min-h-[480px] flex-col justify-between gap-3 p-4 lg:col-span-8">
            {!activeConversation ? (
              <EmptyState title="یک گفتگو را انتخاب کنید" />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hh-border pb-3">
                  <div>
                    <h2 className="text-sm font-extrabold text-hh-text">
                      {activeConversation.userDisplayName || 'بازیکن'}
                    </h2>
                    <p className="text-[11px] text-hh-muted">{translateStatus(activeConversation.status)}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    isLoading={blockPending}
                    onClick={() => void handleToggleBlock()}
                    startIcon={<Ban className="h-3.5 w-3.5" />}
                  >
                    {activeConversation.status.startsWith('BLOCKED') ? 'رفع مسدودی' : 'مسدودسازی'}
                  </Button>
                </div>

                <div className="flex max-h-[320px] flex-1 flex-col gap-2 overflow-y-auto py-2">
                  {hasOlderMessages ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      isLoading={isFetchingOlder}
                      onClick={fetchOlderMessages}
                    >
                      پیام‌های قدیمی‌تر
                    </Button>
                  ) : null}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`max-w-[80%] rounded-[var(--radius-md)] px-4 py-2 text-xs leading-6 ${
                        msg.senderSide === 'VENUE'
                          ? 'self-start bg-hh-purple/25 text-hh-text'
                          : 'self-end border border-hh-border bg-hh-raised text-hh-text'
                      }`}
                    >
                      <p className="text-[10px] font-bold text-hh-cyan">{msg.senderDisplayName}</p>
                      <p>{msg.content}</p>
                      <span className="hh-tabular text-[10px] text-hh-muted">
                        {formatJalaliDateTime(msg.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>

                {isReadOnly ? (
                  <p className="rounded-lg border border-hh-gold/40 bg-hh-gold/10 p-3 text-xs text-hh-gold">
                    این گفتگو بسته یا مسدود شده است.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 border-t border-hh-border pt-3">
                    {guardError ? <p className="text-xs font-bold text-hh-red">{guardError}</p> : null}
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Input
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          placeholder="پاسخ رسمی شعبه (بدون شماره کارت و لینک)..."
                        />
                      </div>
                      <Button
                        isLoading={isSending}
                        disabled={!messageInput.trim()}
                        onClick={() => void handleSendVenueReply()}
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
      )}
    </OperatorShell>
  );
}

