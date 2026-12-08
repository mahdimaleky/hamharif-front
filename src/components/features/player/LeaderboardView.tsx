'use client';

import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useLeaderboardPage } from '@/hooks/pages/player/useLeaderboardPage';
import { cn, toPersianDigits } from '@/lib/utils';
import type { LeaderboardResponse, LeaderboardScopeEnum, RankingTypeEnum } from '@/types';

export interface LeaderboardViewProps {
  initialLeaderboard?: LeaderboardResponse | null;
}

/**
 * M15 — جدول قهرمانان (Thin View)
 */
export function LeaderboardView({ initialLeaderboard }: LeaderboardViewProps) {
  const {
    scope,
    setScope,
    rankingType,
    setRankingType,
    selectedGameId,
    setSelectedGameId,
    selectedVenueId,
    setSelectedVenueId,
    limit,
    setLimit,
    activeCityName,
    games,
    venues,
    leaderboard,
    rankings,
    myRank,
    isLoading,
  } = useLeaderboardPage(initialLeaderboard);

  const scoreLabel =
    rankingType === 'OFFICIAL_ELO'
      ? 'ELO'
      : rankingType === 'CASUAL_SCORE'
        ? 'امتیاز دوستانه'
        : 'سطح XP';

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">جدول قهرمانان</h1>
          <p className="text-sm text-hh-muted">هر بازی، یک قدم تا قهرمانی</p>
        </div>

        {/* Scope Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'GLOBAL', label: 'کشوری' },
              { key: 'CITY', label: activeCityName },
              { key: 'VENUE', label: 'مجموعه' },
            ] as Array<{ key: LeaderboardScopeEnum; label: string }>
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setScope(item.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                scope === item.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Ranking Type Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'OFFICIAL_ELO', label: 'رسمی ELO' },
              { key: 'CASUAL_SCORE', label: 'دوستانه' },
              { key: 'XP_LEVEL', label: 'XP' },
            ] as Array<{ key: RankingTypeEnum; label: string }>
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRankingType(item.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2 text-xs font-bold transition',
                rankingType === item.key
                  ? 'border-hh-purple/60 bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Optional Game & Venue Filter */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            placeholder="همه بازی‌ها"
            value={selectedGameId}
            onChange={(e) => setSelectedGameId(e.target.value)}
            options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
          />
          {scope === 'VENUE' ? (
            <Select
              placeholder="انتخاب مجموعه"
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              options={venues.map((v) => ({ value: v.id, label: v.name }))}
            />
          ) : null}
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/trophy-compete.png"
            alt="قهرمانان این هفته"
            className="h-40 w-full object-cover opacity-70"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-start">
            <h2 className="text-xl font-extrabold text-hh-text">قهرمانان این هفته</h2>
            <p className="text-xs text-hh-muted">
              {leaderboard?.gameTitle || 'رتبه‌بندی رسمی هم‌حریف'}
            </p>
          </div>
        </div>

        {/* Rankings */}
        {isLoading ? (
          <CardListSkeleton count={4} />
        ) : rankings.length === 0 ? (
          <EmptyState
            title="رتبه‌ای در این محدوده ثبت نشده است"
            description="با انجام مسابقات رسمی یا دوستانه در این جدول قرار بگیر."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {rankings.map((entry) => (
              <Link
                key={entry.userId}
                href={`${ROUTES.PROFILE}/${entry.userId}`}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-hh-border bg-hh-surface px-4 py-3 transition hover:border-hh-purple"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.avatarUrl || '/images/avatar-cyber.png'}
                    alt={entry.displayName}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div className="text-start">
                    <p className="hh-tabular text-sm font-extrabold text-hh-text">
                      {toPersianDigits(entry.rank)} {entry.displayName}
                    </p>
                    <p className="hh-tabular text-xs text-hh-muted">
                      مشاهده پاسپورت • {scoreLabel} {toPersianDigits(entry.score)}
                    </p>
                  </div>
                </div>

                {entry.rank <= 3 ? (
                  <Badge variant="gold" className="hh-tabular">
                    نفر {toPersianDigits(entry.rank)}
                  </Badge>
                ) : null}
              </Link>
            ))}
          </div>
        )}

        {myRank ? (
          <Card className="border-hh-gold/40 px-4 py-3 text-center text-xs font-semibold text-hh-gold">
            <span className="hh-tabular">
              رتبهٔ من: {toPersianDigits(myRank.rank)} • صدک{' '}
              {toPersianDigits(Math.round(myRank.percentile))}
              {myRank.gapToNextRank
                ? ` • ${toPersianDigits(myRank.gapToNextRank)} امتیاز تا نفر قبل`
                : ''}
            </span>
          </Card>
        ) : null}

        {limit < 50 ? (
          <Button fullWidth size="lg" onClick={() => setLimit(50)}>
            نمایش رتبه‌های ۱ تا ۵۰
          </Button>
        ) : null}
      </div>
    </PlayerShell>
  );
}

