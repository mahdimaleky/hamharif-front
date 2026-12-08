'use client';

import { Calendar, Crown, GitBranch, Ticket, Trophy } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useVenueOwnerEventsPage } from '@/hooks/pages/venue/useVenueOwnerEventsPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type {
  EventCategoryEnum,
  TournamentFormatEnum,
  TournamentParticipantTypeEnum,
} from '@/types';

import { VENUE_CONSOLE_NAV } from './venue-nav';

/**
 * V06–V07 — برگزاری تورنمنت، رویداد تماشاگران و اشتراک Venue Pro (Thin View)
 */
export function VenueOwnerEventsView() {
  const {
    myVenues,
    effectiveVenueId,
    switchVenue,
    games,
    tournaments,
    venueEvents,
    venuePlans,
    activeVenueSubscription,
    isLoading,
    trnTitle,
    setTrnTitle,
    trnGameId,
    setTrnGameId,
    trnFormat,
    setTrnFormat,
    trnParticipantType,
    setTrnParticipantType,
    trnMaxParticipants,
    setTrnMaxParticipants,
    trnEntryFeeToman,
    setTrnEntryFeeToman,
    trnPrizePoolToman,
    setTrnPrizePoolToman,
    trnStartLocal,
    setTrnStartLocal,
    createTrnPending,
    bracketPending,
    handleCreateTournament,
    handleGenerateBracket,
    handleCancelTournament,
    evtTitle,
    setEvtTitle,
    evtCategory,
    setEvtCategory,
    evtStartLocal,
    setEvtStartLocal,
    evtEndLocal,
    setEvtEndLocal,
    evtCapacity,
    setEvtCapacity,
    evtTierName,
    setEvtTierName,
    evtTierPriceToman,
    setEvtTierPriceToman,
    createEvtPending,
    publishEvtPending,
    handleCreateEvent,
    handlePublishEvent,
    handleCancelEvent,
    subscribePending,
    handleSubscribeVenue,
  } = useVenueOwnerEventsPage();

  return (
    <ConsoleShell
      consoleTitle="پنل مالک مجموعه"
      roleHeaderLabel="مالک مجموعه"
      pageTitle="برگزاری تورنمنت، رویداد تماشاگران و اشتراک ویژه"
      pageSubtitle="طراحی براکت رقابت‌ها، فروش بلیت واچ‌پارتی و ارتقای مجموعه به پلن حرفه‌ای"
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
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${v.id === effectiveVenueId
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
            {/* V06: Tournaments */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                  <Trophy className="h-4 w-4 text-hh-gold" />
                  ایجاد تورنمنت جدید
                </h2>
                <Input
                  label="عنوان تورنمنت"
                  value={trnTitle}
                  onChange={(e) => setTrnTitle(e.target.value)}
                  placeholder="جام تابستانه فیفا ۲۵"
                />
                <select
                  value={trnGameId}
                  onChange={(e) => setTrnGameId(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="">انتخاب بازی...</option>
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.titleFa || g.title}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={trnFormat}
                    onChange={(e) => setTrnFormat(e.target.value as TournamentFormatEnum)}
                    className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                  >
                    <option value="SINGLE_ELIMINATION">تک‌حذفی</option>
                    <option value="DOUBLE_ELIMINATION">دوحذفی</option>
                    <option value="ROUND_ROBIN">دوره‌ای</option>
                  </select>
                  <select
                    value={trnParticipantType}
                    onChange={(e) =>
                      setTrnParticipantType(e.target.value as TournamentParticipantTypeEnum)
                    }
                    className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                  >
                    <option value="SOLO">انفرادی (SOLO)</option>
                    <option value="TEAM">تیمی (TEAM)</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="سقف شرکت‌کننده"
                    type="number"
                    value={trnMaxParticipants}
                    onChange={(e) => setTrnMaxParticipants(e.target.value)}
                  />
                  <Input
                    label="ورودی (تومان)"
                    type="number"
                    value={trnEntryFeeToman}
                    onChange={(e) => setTrnEntryFeeToman(e.target.value)}
                  />
                  <Input
                    label="جایزه کل (تومان)"
                    type="number"
                    value={trnPrizePoolToman}
                    onChange={(e) => setTrnPrizePoolToman(e.target.value)}
                  />
                </div>
                <Input
                  label="زمان شروع (میلادی → تبدیل ISO-8601)"
                  type="datetime-local"
                  value={trnStartLocal}
                  onChange={(e) => setTrnStartLocal(e.target.value)}
                />
                <Button isLoading={createTrnPending} onClick={() => void handleCreateTournament()}>
                  ساخت تورنمنت شعبه
                </Button>
              </Card>

              <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
                <h2 className="text-base font-extrabold text-hh-text">تورنمنت‌های این شعبه</h2>
                {tournaments.length === 0 ? (
                  <EmptyState title="هنوز تورنمنتی ثبت نشده" />
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {tournaments.map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs"
                      >
                        <div>
                          <Link
                            href={ROUTES.TOURNAMENT_DETAIL(t.id)}
                            className="font-bold text-hh-purple hover:underline"
                          >
                            {t.title}
                          </Link>
                          <p className="hh-tabular mt-1 text-hh-muted">
                            {t.gameTitle} • {toPersianDigits(t.registeredParticipantsCount)}/
                            {toPersianDigits(t.maxParticipants)} • جایزه:{' '}
                            {formatCurrencyIrr(t.prizePoolIrr)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={t.status === 'ONGOING' ? 'green' : 'gold'}>
                            {translateStatus(t.status)}
                          </Badge>
                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={bracketPending}
                            onClick={() => handleGenerateBracket(t.id)}
                            startIcon={<GitBranch className="h-3.5 w-3.5" />}
                          >
                            تولید براکت
                          </Button>
                          {t.status !== 'CANCELLED' && t.status !== 'COMPLETED' ? (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={bracketPending}
                              onClick={() => handleCancelTournament(t.id)}
                            >
                              لغو
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* V07: Spectator Events */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                  <Ticket className="h-4 w-4 text-hh-pink" />
                  تعریف رویداد تماشاگران و بلیت‌فروشی
                </h2>
                <Input
                  label="عنوان رویداد"
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  placeholder="واچ‌پارتی فینال لیگ قهرمانان / دوتا ۲"
                />
                <select
                  value={evtCategory}
                  onChange={(e) => setEvtCategory(e.target.value as EventCategoryEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="ESPORTS_TOURNAMENT">پخش فینال گیمینگ</option>
                  <option value="PHYSICAL_SPORTS_MATCH">مسابقه ورزشی حضوری</option>
                  <option value="COMMUNITY_MEETUP">گردهمایی جامعه</option>
                  <option value="WORKSHOP_EXHIBITION">کارگاه و نمایشگاه</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="شروع رویداد"
                    type="datetime-local"
                    value={evtStartLocal}
                    onChange={(e) => setEvtStartLocal(e.target.value)}
                  />
                  <Input
                    label="پایان رویداد"
                    type="datetime-local"
                    value={evtEndLocal}
                    onChange={(e) => setEvtEndLocal(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="ظرفیت کل"
                    type="number"
                    value={evtCapacity}
                    onChange={(e) => setEvtCapacity(e.target.value)}
                  />
                  <Input
                    label="عنوان جایگاه"
                    value={evtTierName}
                    onChange={(e) => setEvtTierName(e.target.value)}
                  />
                  <Input
                    label="قیمت بلیت (تومان)"
                    type="number"
                    value={evtTierPriceToman}
                    onChange={(e) => setEvtTierPriceToman(e.target.value)}
                  />
                </div>
                <Button isLoading={createEvtPending} onClick={() => void handleCreateEvent()}>
                  ایجاد رویداد و جایگاه بلیت
                </Button>
              </Card>

              <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                  <Calendar className="h-4 w-4 text-hh-cyan" />
                  رویدادهای تماشاگری این شعبه
                </h2>
                {venueEvents.length === 0 ? (
                  <EmptyState title="رویدادی ثبت نشده است" />
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {venueEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs"
                      >
                        <div>
                          <Link
                            href={ROUTES.EVENT_DETAIL(ev.id)}
                            className="font-bold text-hh-cyan hover:underline"
                          >
                            {ev.title}
                          </Link>
                          <p className="hh-tabular mt-1 text-hh-muted">
                            {formatJalaliDateTime(ev.eventStartAt)} • فروش:{' '}
                            {toPersianDigits(ev.totalTicketsSold)} /{' '}
                            {toPersianDigits(ev.totalSpectatorCapacity)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={ev.status === 'PUBLISHED' ? 'green' : 'gold'}>
                            {translateStatus(ev.status)}
                          </Badge>
                          {ev.status === 'DRAFT' ? (
                            <Button
                              size="sm"
                              isLoading={publishEvtPending}
                              onClick={() => handlePublishEvent(ev.id)}
                            >
                              انتشار و شروع فروش
                            </Button>
                          ) : null}
                          {ev.status !== 'CANCELLED' && ev.status !== 'COMPLETED' ? (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={publishEvtPending}
                              onClick={() => handleCancelEvent(ev.id)}
                            >
                              لغو
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Venue Pro Subscription */}
            <Card className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                  <Crown className="h-5 w-5 text-hh-gold" />
                  اشتراک تجاری مجموعه (Venue Pro — بوست ۱.۵x اسلات خالی)
                </h2>
                {activeVenueSubscription ? (
                  <Badge variant="green">فعال: {activeVenueSubscription.planName}</Badge>
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {venuePlans.map((plan) => (
                  <Card key={plan.id} variant="raised" className="flex flex-col justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm font-extrabold text-hh-text">{plan.name}</p>
                      <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-gold">
                        {formatCurrencyIrr(plan.priceRials)}
                      </p>
                      <p className="hh-tabular text-[11px] text-hh-muted">
                        {formatCurrencyIrr(plan.priceRials, { unit: 'IRR' })} /{' '}
                        {toPersianDigits(plan.durationDays)} روز
                      </p>
                    </div>
                    <Button
                      size="sm"
                      isLoading={subscribePending}
                      disabled={activeVenueSubscription?.planId === plan.id}
                      onClick={() => void handleSubscribeVenue(plan.id)}
                    >
                      {activeVenueSubscription?.planId === plan.id ? 'فعال است' : 'فعال‌سازی برای شعبه'}
                    </Button>
                  </Card>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </ConsoleShell>
  );
}

