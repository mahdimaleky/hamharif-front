'use client';

import { Calendar, MapPin, Search, Ticket, Users } from 'lucide-react';
import Link from 'next/link';

import { EventTicketQrModal } from '@/components/modals/EventTicketQrModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { EVENT_CATEGORY_LABELS, useEventsPage } from '@/hooks/pages/events/useEventsPage';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type {
  EventCategoryEnum,
  PagedResponse,
  SpectatorEventSummaryResponse,
} from '@/types';

const CATEGORY_OPTIONS: Array<{ value: EventCategoryEnum | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'همه رویدادها' },
  { value: 'ESPORTS_TOURNAMENT', label: 'پخش و فینال' },
  { value: 'PHYSICAL_SPORTS_MATCH', label: 'ورزشی حضوری' },
  { value: 'COMMUNITY_MEETUP', label: 'گردهمایی جامعه' },
  { value: 'WORKSHOP_EXHIBITION', label: 'کارگاه و نمایشگاه' },
];

export interface EventsListViewProps {
  initialEvents?: PagedResponse<SpectatorEventSummaryResponse> | null;
}

/**
 * M22 — فهرست رویدادها و بلیت تماشا (Thin View)
 */
export function EventsListView({ initialEvents }: EventsListViewProps) {
  const {
    isAuthenticated,
    search,
    category,
    page,
    totalPages,
    events,
    myTickets,
    isLoading,
    selectedTicketId,
    setPage,
    handleCategoryChange,
    handleSearchChange,
    openTicketModal,
    closeTicketModal,
  } = useEventsPage(initialEvents);

  return (
    <PlayerShell>
      <div className="flex flex-col gap-6">
        <section className="rounded-[var(--radius-lg)] border border-hh-border bg-gradient-to-l from-hh-surface via-hh-raised/90 to-hh-bg p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="pink">رویدادها و واچ‌پارتی</Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
                رویدادهای حضوری و بلیت تماشا
              </h1>
              <p className="mt-1 text-xs leading-6 text-hh-muted">
                پخش زنده فینال‌های گیمینگ، مسابقات حضوری، همتایابی در سالن و صدور بلیت QR با امتیاز وفاداری.
              </p>
            </div>
            <Link href={ROUTES.COMPETE}>
              <Button variant="secondary" size="sm">
                بازگشت به میدان رقابت
              </Button>
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="جستجوی رویداد، سالن یا بازی..."
                startSlot={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORY_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleCategoryChange(item.value)}
                  className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${category === item.value
                      ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                      : 'border-hh-border bg-hh-surface text-hh-muted hover:text-hh-text'
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {isAuthenticated && myTickets.length > 0 ? (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-hh-text">بلیت‌های فعال من</h2>
              <Badge variant="cyan" className="hh-tabular">
                {toPersianDigits(myTickets.length)} بلیت
              </Badge>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {myTickets.map((ticket) => (
                <Card
                  key={ticket.ticketId}
                  className="flex min-w-[260px] shrink-0 flex-col justify-between gap-3 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-hh-cyan">{ticket.tierName}</span>
                      <Badge variant={ticket.status === 'ACTIVE' ? 'green' : 'gold'}>
                        {ticket.status === 'ACTIVE' ? 'آماده ورود' : 'استفاده‌شده'}
                      </Badge>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-hh-text">{ticket.eventTitle}</h3>
                    <p className="mt-1 text-xs text-hh-muted">{ticket.venueName}</p>
                    <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                      {formatJalaliDateTime(ticket.eventStartAt)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openTicketModal(ticket.ticketId)}
                    startIcon={<Ticket className="h-4 w-4" />}
                  >
                    نمایش بارکد QR ورود
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-hh-text">رویدادهای پیش‌رو</h2>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(events.length)} رویداد
            </span>
          </div>

          {isLoading ? (
            <CardListSkeleton />
          ) : events.length === 0 ? (
            <EmptyState
              title="رویدادی یافت نشد"
              description="در این دسته‌بندی یا عبارت جستجو رویدادی ثبت نشده است."
              actionLabel="نمایش همه رویدادها"
              onAction={() => {
                handleCategoryChange('ALL');
                handleSearchChange('');
              }}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((item) => (
                <Link key={item.id} href={ROUTES.EVENT_DETAIL(item.id)}>
                  <ImageCard
                    title={item.title}
                    subtitle={item.venueName}
                    imageUrl={item.coverUrl}
                    badge={<Badge variant="pink">{EVENT_CATEGORY_LABELS[item.category]}</Badge>}
                    footer={
                      <div className="flex flex-col gap-1.5 text-xs text-hh-muted">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-hh-cyan" />
                          <span>{item.cityName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-hh-purple" />
                          <span className="hh-tabular">{formatJalaliDateTime(item.eventStartAt)}</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between border-t border-hh-border/60 pt-2">
                          <span className="hh-tabular flex items-center gap-1 text-hh-text">
                            <Users className="h-3.5 w-3.5 text-hh-green" />
                            {toPersianDigits(item.remainingCapacity)} صندلی خالی
                          </span>
                          <span className="hh-tabular font-bold text-hh-gold">
                            از {formatCurrencyIrr(item.minPriceIrr)}
                          </span>
                        </div>
                      </div>
                    }
                  />
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                صفحه قبل
              </Button>
              <span className="hh-tabular text-xs text-hh-muted">
                صفحه {toPersianDigits(page + 1)} از {toPersianDigits(totalPages)}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                صفحه بعد
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      <EventTicketQrModal ticketId={selectedTicketId} onClose={closeTicketModal} />
    </PlayerShell>
  );
}
