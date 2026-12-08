'use client';

import { Search, Swords, Trophy } from 'lucide-react';
import Link from 'next/link';

import { DailyQuotaLimitModal } from '@/components/modals/DailyQuotaLimitModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HorizontalRail, ImageCard } from '@/components/ui/ImageCard';
import { Input, Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useCompetePage } from '@/hooks/pages/compete/useCompetePage';
import { translateStatus } from '@/lib/labels';
import {
  cn,
  formatCurrencyIrr,
  formatJalaliDateTime,
  toPersianDigits,
} from '@/lib/utils';
import type { PagedResponse, TournamentSummaryResponse } from '@/types';

export interface CompeteArenaViewProps {
  initialTournaments?: PagedResponse<TournamentSummaryResponse>;
}

/**
 * M17 — میدان رقابت (Thin View)
 */
export function CompeteArenaView({ initialTournaments }: CompeteArenaViewProps) {
  const {
    modeTab,
    setModeTab,
    listTab,
    setListTab,
    games,
    selectedGameId,
    setSelectedGameId,
    activeCityName,
    dailyOnlineUsed,
    dailyOnlineLimit,
    opponents,
    isSearchingOpponents,
    searchOpponentsEnabled,
    handleFindOpponents,
    incomingChallenges,
    filteredListMatches,
    tournaments,
    matchCodeInput,
    setMatchCodeInput,
    isLookingUpCode,
    handleLookupByCode,
    handleAcceptChallenge,
    handleRejectChallenge,
    showQuotaModal,
    setShowQuotaModal,
  } = useCompetePage(initialTournaments);

  const remainingQuota = Math.max(0, dailyOnlineLimit - dailyOnlineUsed);

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-extrabold text-hh-text">میدان رقابت</h1>
            <p className="text-sm text-hh-muted">میدان را انتخاب کن؛ حریفت را پیدا کن</p>
          </div>
          <Link href={`${ROUTES.COMPETE}/challenge`}>
            <Button size="sm" startIcon={<Swords className="h-4 w-4" />}>
              ساخت چالش
            </Button>
          </Link>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-arena.png"
            alt="آماده‌ای به چالش بکشی؟"
            className="h-44 w-full object-cover opacity-70"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-start">
            <h2 className="text-xl font-extrabold text-hh-text">آماده‌ای به چالش بکشی؟</h2>
            <p className="text-xs text-hh-muted">آنلاین و حضوری • انفرادی و تیمی</p>
          </div>
        </div>

        {/* Mode Tabs: آنلاین | حضوری | تیمی */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'ONLINE', label: 'آنلاین' },
              { key: 'VENUE', label: 'حضوری' },
              { key: 'TEAM', label: 'تیمی' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setModeTab(tab.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                modeTab === tab.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Daily Online Quota Banner */}
        <Card className="px-4 py-3 text-center text-xs font-semibold text-hh-cyan">
          <span className="hh-tabular">
            {toPersianDigits(remainingQuota)} از {toPersianDigits(dailyOnlineLimit)} مسابقهٔ آنلاین امروز باقی مانده • بازنشانی ۰۰:۰۰ تهران
          </span>
        </Card>

        {/* Matchmaking */}
        <Card className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between text-xs text-hh-muted">
            <span>حریف‌یابی هوشمند ({activeCityName})</span>
            <span>هم‌سطح ELO</span>
          </div>
          <Select
            placeholder="همه بازی‌ها"
            value={selectedGameId}
            onChange={(e) => setSelectedGameId(e.target.value)}
            options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
          />
          <Button
            fullWidth
            size="lg"
            isLoading={isSearchingOpponents}
            onClick={handleFindOpponents}
          >
            پیدا کردن حریف
          </Button>
        </Card>

        {/* Matchmaking Results */}
        {searchOpponentsEnabled ? (
          isSearchingOpponents ? (
            <CardListSkeleton count={2} />
          ) : opponents.length === 0 ? (
            <EmptyState
              title="حریف هم‌سطحی پیدا نشد"
              description="می‌توانی با ساخت چالش مستقیم یا تغییر بازی حریفت را دعوت کنی."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {opponents.map((opp) => (
                <Card key={opp.userId} className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={opp.avatarUrl || '/images/avatar-cyber.png'}
                      alt={opp.displayName}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div className="text-start">
                      <p className="text-sm font-bold text-hh-text">{opp.displayName}</p>
                      <p className="hh-tabular text-xs text-hh-muted">
                        ELO {toPersianDigits(opp.officialRankScore)} • نرخ برد{' '}
                        {toPersianDigits(Math.round(opp.winRate))}٪
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`${ROUTES.COMPETE}/challenge?opponentId=${opp.userId}&opponentName=${encodeURIComponent(opp.displayName)}&mode=${modeTab === 'VENUE' ? 'venue' : 'casual'}`}
                  >
                    <Button size="sm">چالش</Button>
                  </Link>
                </Card>
              ))}
            </div>
          )
        ) : null}

        {/* Lookup Match by Code */}
        <div className="flex items-end gap-2">
          <Input
            label="جستجو با کد کوتاه مسابقه"
            placeholder="مثلاً MCH-4821"
            dir="ltr"
            className="text-end"
            value={matchCodeInput}
            onChange={(e) => setMatchCodeInput(e.target.value)}
            startSlot={<Search className="h-4 w-4" />}
          />
          <Button
            variant="secondary"
            isLoading={isLookingUpCode}
            onClick={handleLookupByCode}
            className="h-11 shrink-0"
          >
            مشاهده
          </Button>
        </div>

        {/* Incoming Challenges */}
        {incomingChallenges.length > 0 ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-extrabold text-hh-text">دعوت‌های مسابقه</h2>
            {incomingChallenges.map((m) => (
              <Card key={m.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-start">
                    <p className="text-sm font-extrabold text-hh-text">
                      {m.player1DisplayName || 'حریف'} در مقابل {m.player2DisplayName || 'شما'}
                    </p>
                    <p className="hh-tabular text-xs text-hh-muted">
                      {m.gameTitle || 'مسابقه'} • {m.matchCode}
                    </p>
                  </div>
                  <Badge variant="gold">{m.matchMode}</Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() =>
                      handleAcceptChallenge(m.id, m.matchMode === 'ONLINE_CASUAL')
                    }
                  >
                    مشاهده و پذیرش
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleRejectChallenge(m.id)}
                  >
                    رد دعوت
                  </Button>
                </div>
              </Card>
            ))}
          </section>
        ) : null}

        {/* Match History / Outgoing */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setListTab('HISTORY')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition',
              listTab === 'HISTORY'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            سوابق
          </button>
          <button
            type="button"
            onClick={() => setListTab('OUTGOING')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition',
              listTab === 'OUTGOING'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            دعوت‌های ارسالی
          </button>
        </div>

        {filteredListMatches.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {filteredListMatches.slice(0, 5).map((m) => (
              <Link
                key={m.id}
                href={`${ROUTES.COMPETE}/matches/${m.id}`}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-hh-border bg-hh-surface p-4 hover:border-hh-purple"
              >
                <div className="text-start">
                  <p className="text-sm font-bold text-hh-text">
                    {m.gameTitle || 'مسابقه'} •{' '}
                    <span className="hh-tabular">{m.matchCode}</span>
                  </p>
                  <p className="hh-tabular text-xs text-hh-muted">
                    {formatJalaliDateTime(m.createdAt)}
                  </p>
                </div>
                <Badge variant="cyan">{translateStatus(m.status)}</Badge>
              </Link>
            ))}
          </div>
        ) : null}

        {/* Tournaments Rail */}
        {tournaments.length > 0 ? (
          <HorizontalRail
            title="تورنمنت‌های فعال"
            action={
              <Link
                href={ROUTES.LEADERBOARD}
                className="inline-flex items-center gap-1 text-xs font-semibold text-hh-purple hover:underline"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>جدول قهرمانان</span>
              </Link>
            }
          >
            {tournaments.map((t) => (
              <Link
                key={t.id}
                href={ROUTES.TOURNAMENT_DETAIL(t.id)}
                className="w-72 shrink-0 snap-start"
              >
                <ImageCard
                  title={t.title}
                  subtitle={`${t.gameTitle} • جایزه ${formatCurrencyIrr(t.prizePoolIrr, { unit: 'IRR' })}`}
                  imageUrl="/images/trophy-compete.png"
                  badge={
                    <Badge variant="purple" className="hh-tabular">
                      {toPersianDigits(t.registeredParticipantsCount)} /{' '}
                      {toPersianDigits(t.maxParticipants)}
                    </Badge>
                  }
                />
              </Link>
            ))}
          </HorizontalRail>
        ) : null}

        <DailyQuotaLimitModal
          isOpen={showQuotaModal}
          usedCount={dailyOnlineUsed}
          limitCount={dailyOnlineLimit}
          onClose={() => setShowQuotaModal(false)}
        />
      </div>
    </PlayerShell>
  );
}

