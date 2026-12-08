'use client';

import {
  Calendar,
  MapPin,
  Sparkles,
  Ticket,
  UserPlus,
  Users,
} from 'lucide-react';
import Link from 'next/link';

import { EventTicketQrModal } from '@/components/modals/EventTicketQrModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { EVENT_CATEGORY_LABELS } from '@/hooks/pages/events/useEventsPage';
import { useEventDetailPage } from '@/hooks/pages/events/useEventDetailPage';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { SpectatorEventResponse } from '@/types';

export interface EventDetailViewProps {
  eventId: string;
  initialEvent?: SpectatorEventResponse | null;
}

/**
 * M22 & M23 — جزئیات رویداد، خرید بلیت جایگاه و همتایابی تماشاگران در سالن (Thin View)
 */
export function EventDetailView({ eventId, initialEvent }: EventDetailViewProps) {
  const {
    event,
    isLoading,
    isAuthenticated,
    activeTab,
    setActiveTab,
    effectiveTierId,
    setSelectedTierId,
    selectedTier,
    quantity,
    setQuantity,
    totalPayableIrr,
    purchasePending,
    handlePurchase,
    eventMyTickets,
    peers,
    peersLoading,
    checkedInOnly,
    setCheckedInOnly,
    inviteTargetUserId,
    setInviteTargetUserId,
    inviteMessage,
    setInviteMessage,
    inviteLocation,
    setInviteLocation,
    invitePending,
    handleSendInvite,
    activeTicketId,
    setActiveTicketId,
  } = useEventDetailPage(eventId, initialEvent);

  return (
    <PlayerShell>
      {isLoading ? (
        <CardListSkeleton />
      ) : !event ? (
        <EmptyState
          title="رویداد پیدا نشد"
          description="ممکن است این رویداد لغو شده یا زمان برگزاری آن به پایان رسیده باشد."
          actionLabel="مشاهده همه رویدادها"
          onAction={() => {
            window.location.href = ROUTES.EVENTS;
          }}
        />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Hero Header */}
          <Card className="overflow-hidden p-0">
            <div className="relative flex min-h-48 flex-col justify-end bg-gradient-to-t from-hh-bg via-hh-surface/85 to-hh-raised p-5 sm:p-6">
              {event.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.coverUrl}
                  alt={event.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              ) : null}
              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="pink">{EVENT_CATEGORY_LABELS[event.category]}</Badge>
                  <Badge variant={event.status === 'PUBLISHED' || event.status === 'ONGOING' ? 'green' : 'gold'}>
                    {event.status === 'ONGOING'
                      ? 'در حال برگزاری'
                      : event.status === 'PUBLISHED'
                        ? 'فروش بلیت فعال'
                        : event.status}
                  </Badge>
                  {event.gameTitle ? <Badge variant="cyan">{event.gameTitle}</Badge> : null}
                </div>
                <h1 className="text-2xl font-extrabold text-hh-text">{event.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-xs text-hh-muted">
                  <Link
                    href={ROUTES.VENUE_DETAIL(event.venueId)}
                    className="flex items-center gap-1 text-hh-cyan hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {event.venueName} ({event.cityName})
                  </Link>
                  <span className="hh-tabular flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-hh-purple" />
                    {formatJalaliDateTime(event.eventStartAt)}
                  </span>
                  <span className="hh-tabular flex items-center gap-1 text-hh-green">
                    <Users className="h-3.5 w-3.5" />
                    {toPersianDigits(event.remainingCapacity)} از{' '}
                    {toPersianDigits(event.totalSpectatorCapacity)} ظرفیت باقی‌مانده
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-hh-border pb-2">
            {[
              { id: 'overview', label: 'معرفی و خرید بلیت' },
              { id: 'peers', label: 'همتایابی تماشاگران سالن' },
              { id: 'tickets', label: `بلیت‌های من (${toPersianDigits(eventMyTickets.length)})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'overview' | 'peers' | 'tickets')}
                className={`whitespace-nowrap rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-hh-raised text-hh-purple'
                    : 'text-hh-muted hover:text-hh-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' ? (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-7">
                <Card className="p-5">
                  <h2 className="text-base font-bold text-hh-text">توضیحات رویداد و شرایط حضور</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-hh-muted">
                    {event.description ??
                      'در این رویداد حضوری می‌توانید همراه سایر گیمرها مسابقه را روی نمایشگر سالن دنبال کرده و در بخش همتایابی حریف هم‌سطح پیدا کنید.'}
                  </p>
                  <div className="mt-4 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs text-hh-muted">
                    <p className="font-semibold text-hh-text">نشانی مجموعه:</p>
                    <p className="mt-1">{event.venueAddress}</p>
                    {event.termsAndConditions ? (
                      <p className="mt-2 border-t border-hh-border/60 pt-2">
                        {event.termsAndConditions}
                      </p>
                    ) : null}
                  </div>
                </Card>

                <Card className="p-5">
                  <h2 className="text-base font-bold text-hh-text">انتخاب جایگاه و ردیف بلیت</h2>
                  <div className="mt-3 flex flex-col gap-2.5">
                    {event.tiers.map((tier) => {
                      const active = effectiveTierId === tier.id;
                      const soldOut = !tier.isActive || tier.remainingCapacity <= 0;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          disabled={soldOut}
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border p-3.5 text-start transition ${
                            active
                              ? 'border-hh-purple bg-hh-purple/10'
                              : 'border-hh-border bg-hh-bg/40 hover:border-hh-purple/50'
                          } ${soldOut ? 'opacity-50' : ''}`}
                        >
                          <div>
                            <p className="text-sm font-bold text-hh-text">{tier.name}</p>
                            {tier.description ? (
                              <p className="mt-0.5 text-xs text-hh-muted">{tier.description}</p>
                            ) : null}
                            <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                              ظرفیت باقی‌مانده: {toPersianDigits(tier.remainingCapacity)} نفر
                            </p>
                          </div>
                          <div className="text-end">
                            <p className="hh-tabular text-sm font-extrabold text-hh-gold">
                              {formatCurrencyIrr(tier.priceIrr)}
                            </p>
                            <p className="hh-tabular text-[10px] text-hh-muted">
                              {formatCurrencyIrr(tier.priceIrr, { unit: 'IRR' })}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </div>

              <div className="lg:col-span-5">
                <Card variant="raised" className="sticky top-24 flex flex-col gap-4 p-5">
                  <h2 className="text-base font-extrabold text-hh-text">صدور آنی بلیت تماشاگر</h2>
                  <div className="flex items-center justify-between text-xs text-hh-muted">
                    <span>جایگاه انتخاب‌شده:</span>
                    <span className="font-bold text-hh-text">
                      {selectedTier?.name ?? 'انتخاب نشده'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-hh-muted">
                    <span>تعداد بلیت (سقف {toPersianDigits(event.maxTicketsPerUser)} عدد):</span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      >
                        -
                      </Button>
                      <span className="hh-tabular w-8 text-center text-sm font-bold text-hh-text">
                        {toPersianDigits(quantity)}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(
                              event.maxTicketsPerUser,
                              selectedTier?.remainingCapacity ?? event.maxTicketsPerUser,
                              q + 1,
                            ),
                          )
                        }
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <div className="border-t border-hh-border pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-hh-muted">جمع قابل پرداخت:</span>
                      <span className="hh-tabular text-lg font-extrabold text-hh-green">
                        {formatCurrencyIrr(totalPayableIrr)}
                      </span>
                    </div>
                    <p className="hh-tabular mt-0.5 text-end text-[11px] text-hh-muted">
                      معادل {formatCurrencyIrr(totalPayableIrr, { unit: 'IRR' })} (کسر از کیف پول)
                    </p>
                  </div>

                  <Button
                    fullWidth
                    isLoading={purchasePending}
                    disabled={!selectedTier || selectedTier.remainingCapacity <= 0}
                    onClick={() => void handlePurchase()}
                    startIcon={<Ticket className="h-4 w-4" />}
                  >
                    {isAuthenticated ? 'خرید بلیت و صدور QR ورود' : 'ورود برای خرید بلیت'}
                  </Button>
                  <p className="text-[11px] leading-5 text-hh-muted">
                    پس از اسکن بلیت در گیت ورودی سالن توسط اپراتور، امتیاز وفاداری رویداد به صورت خودکار به حساب شما اضافه می‌شود.
                  </p>
                </Card>
              </div>
            </div>
          ) : null}

          {activeTab === 'peers' ? (
            <Card className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-hh-text">
                    همتایابی با تماشاگران هم‌سطح در سالن
                  </h2>
                  <p className="mt-0.5 text-xs text-hh-muted">
                    لیست حریف‌ها و گیمرهای حاضر در این رویداد بر اساس سطح ELO و بازی مورد علاقه.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-hh-text">
                  <input
                    type="checkbox"
                    checked={checkedInOnly}
                    onChange={(e) => setCheckedInOnly(e.target.checked)}
                    className="h-4 w-4 accent-hh-purple"
                  />
                  فقط افراد حاضر در سالن (چک‌این‌شده)
                </label>
              </div>

              {!isAuthenticated ? (
                <EmptyState
                  title="برای مشاهده هم‌سطح‌ها وارد شوید"
                  description="همتایابی حضوری در رویداد برای اعضای واردشده فعال است."
                  actionLabel="ورود به حساب"
                  onAction={() => {
                    window.location.href = ROUTES.LOGIN;
                  }}
                />
              ) : peersLoading ? (
                <CardListSkeleton />
              ) : peers.length === 0 ? (
                <EmptyState
                  title="هنوز تماشاگری در این فیلتر ثبت نشده"
                  description="می‌توانید فیلتر «فقط افراد حاضر» را بردارید یا منتظر ورود بقیه بمانید."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {peers.map((peer) => (
                    <Card key={peer.userId} variant="raised" className="flex flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-hh-text">
                              {peer.displayName}
                            </span>
                            {peer.checkedIn ? (
                              <Badge variant="green">حاضر در سالن</Badge>
                            ) : (
                              <Badge variant="neutral">دارنده بلیت</Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-hh-muted">
                            @{peer.username}
                            {peer.tierOrSeatName ? ` • ${peer.tierOrSeatName}` : ''}
                          </p>
                        </div>
                        {peer.officialRankScore !== undefined ? (
                          <Badge variant="cyan" className="hh-tabular">
                            ELO {toPersianDigits(peer.officialRankScore)}
                          </Badge>
                        ) : null}
                      </div>

                      {peer.intent ? (
                        <p className="text-xs text-hh-gold">
                          <Sparkles className="me-1 inline h-3.5 w-3.5" />
                          {peer.intent}
                        </p>
                      ) : null}

                      {inviteTargetUserId === peer.userId ? (
                        <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/70 p-3">
                          <Input
                            value={inviteLocation}
                            onChange={(e) => setInviteLocation(e.target.value)}
                            placeholder="محل پیشنهادی در سالن (مثلاً کافه یا میز ۳)"
                          />
                          <Input
                            value={inviteMessage}
                            onChange={(e) => setInviteMessage(e.target.value)}
                            placeholder="پیام کوتاه (مثلاً پایه یک دست فیفا هستی؟)"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              isLoading={invitePending}
                              onClick={() => void handleSendInvite()}
                            >
                              ارسال دعوت
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setInviteTargetUserId(null)}
                            >
                              انصراف
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setInviteTargetUserId(peer.userId)}
                          startIcon={<UserPlus className="h-4 w-4" />}
                        >
                          ارسال دعوت‌نامه آشنایی / بازی
                        </Button>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          ) : null}

          {activeTab === 'tickets' ? (
            <div className="flex flex-col gap-3">
              {eventMyTickets.length === 0 ? (
                <EmptyState
                  title="بلیت فعالی برای این رویداد ندارید"
                  description="از تب «معرفی و خرید بلیت» جایگاه مورد نظر خود را رزرو کنید."
                  actionLabel="انتخاب جایگاه"
                  onAction={() => setActiveTab('overview')}
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {eventMyTickets.map((ticket) => (
                    <Card key={ticket.ticketId} className="flex items-center justify-between gap-3 p-4">
                      <div>
                        <p className="text-sm font-bold text-hh-text">{ticket.tierName}</p>
                        <p className="hh-tabular mt-1 text-xs text-hh-cyan">{ticket.ticketCode}</p>
                        <p className="hh-tabular mt-1 text-xs text-hh-muted">
                          {formatCurrencyIrr(ticket.pricePaidIrr)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setActiveTicketId(ticket.ticketId)}
                        startIcon={<Ticket className="h-4 w-4" />}
                      >
                        کارت بلیت QR
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      <EventTicketQrModal ticketId={activeTicketId} onClose={() => setActiveTicketId(null)} />
    </PlayerShell>
  );
}
