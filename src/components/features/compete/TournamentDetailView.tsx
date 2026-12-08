'use client';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { useTournamentDetailPage } from '@/hooks/pages/compete/useTournamentDetailPage';
import { translateStatus } from '@/lib/labels';
import {
  cn,
  formatCurrencyIrr,
  formatJalaliDateTime,
  toPersianDigits,
} from '@/lib/utils';
import type { TournamentBracketResponse, TournamentResponse } from '@/types';

export interface TournamentDetailViewProps {
  id: string;
  initialTournament: TournamentResponse | null;
  initialBracket: TournamentBracketResponse | null;
}

/**
 * M21 — تورنمنت‌ها و براکت زنده (Thin View)
 */
export function TournamentDetailView({
  id,
  initialTournament,
  initialBracket,
}: TournamentDetailViewProps) {
  const {
    tournament,
    rounds,
    activeTab,
    setActiveTab,
    myTeams,
    selectedTeamId,
    setSelectedTeamId,
    isLoading,
    isRegistering,
    handleRegister,
  } = useTournamentDetailPage(id, initialTournament, initialBracket);

  if (isLoading) {
    return (
      <PlayerShell>
        <CardListSkeleton count={3} />
      </PlayerShell>
    );
  }

  if (!tournament) {
    return (
      <PlayerShell>
        <EmptyState title="تورنمنت پیدا نشد" description="شناسه تورنمنت معتبر نیست." />
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">تورنمنت‌ها و براکت</h1>
          <p className="text-sm text-hh-muted">جام‌های باز و رقابت‌های زنده</p>
        </div>

        {/* Cover */}
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tournament.bannerUrl || '/images/trophy-compete.png'}
            alt={tournament.title}
            className="h-48 w-full object-cover opacity-75"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-start">
            <h2 className="text-xl font-extrabold text-hh-text">{tournament.title}</h2>
            <p className="hh-tabular text-xs text-hh-muted">
              جایزه {formatCurrencyIrr(tournament.prizePoolIrr, { unit: 'IRR' })} •{' '}
              {translateStatus(tournament.status)}
            </p>
          </div>
        </div>

        {/* Tabs: جزئیات | براکت زنده | قوانین */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'DETAILS', label: 'جزئیات' },
              { key: 'BRACKET', label: 'براکت زنده' },
              { key: 'RULES', label: 'قوانین' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                activeTab === tab.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'DETAILS' ? (
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-2.5 p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-hh-muted">ثبت‌نام</span>
                <span className="hh-tabular font-bold text-hh-text">
                  {toPersianDigits(tournament.registeredParticipantsCount)} از{' '}
                  {toPersianDigits(tournament.maxParticipants)} شرکت‌کننده
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hh-muted">ورودی</span>
                <span className="hh-tabular font-bold text-hh-cyan">
                  {tournament.entryFeeIrr > 0
                    ? formatCurrencyIrr(tournament.entryFeeIrr, { unit: 'IRR' })
                    : 'رایگان'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-hh-muted">شروع</span>
                <span className="hh-tabular font-bold text-hh-text">
                  {formatJalaliDateTime(tournament.startTime)}
                </span>
              </div>
            </Card>

            {tournament.participantType === 'TEAM' && myTeams.length > 0 ? (
              <Select
                label="انتخاب تیم برای ثبت‌نام"
                placeholder="انتخاب تیم"
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                options={myTeams.map((t) => ({ value: t.id, label: `${t.name} [${t.tag}]` }))}
              />
            ) : null}

            <Button
              fullWidth
              size="lg"
              disabled={tournament.status !== 'REGISTRATION_OPEN'}
              isLoading={isRegistering}
              onClick={handleRegister}
            >
              {tournament.participantType === 'TEAM'
                ? 'ثبت‌نام تیمی و پرداخت'
                : 'ثبت‌نام انفرادی و پرداخت'}
            </Button>
          </div>
        ) : null}

        {activeTab === 'BRACKET' ? (
          rounds.length === 0 ? (
            <EmptyState
              title="براکت هنوز تولید نشده است"
              description="پس از پایان ثبت‌نام، جدول حذفی یا دوره‌ای اینجا نمایش داده می‌شود."
            />
          ) : (
            <div className="hh-rail flex gap-4 overflow-x-auto pb-2">
              {rounds.map(([roundNum, nodes]) => (
                <div key={roundNum} className="flex min-w-64 flex-col gap-3">
                  <Badge variant="purple" className="hh-tabular self-start">
                    دور {toPersianDigits(roundNum)}
                  </Badge>
                  {nodes.map((node) => (
                    <Card key={node.id} className="flex flex-col gap-2 p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-hh-text">
                          {node.participant1Name || 'در انتظار'}
                        </span>
                        <Badge
                          variant={
                            node.status === 'IN_PROGRESS'
                              ? 'green'
                              : node.status === 'COMPLETED'
                                ? 'cyan'
                                : 'neutral'
                          }
                        >
                          {translateStatus(node.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between border-t border-hh-border/70 pt-2">
                        <span className="font-bold text-hh-text">
                          {node.participant2Name || 'در انتظار'}
                        </span>
                        {node.scoreSummary ? (
                          <span className="hh-tabular font-bold text-hh-gold">
                            {node.scoreSummary}
                          </span>
                        ) : null}
                      </div>
                    </Card>
                  ))}
                </div>
              ))}
            </div>
          )
        ) : null}

        {activeTab === 'RULES' ? (
          <Card className="p-5 text-start text-sm leading-7 text-hh-muted">
            {tournament.rules ||
              'قوانین رسمی مسابقات هم‌حریف شامل حضور به‌موقع، رعایت اخلاق حرفه‌ای و تأیید نهایی نتیجه توسط داور اجرا می‌شود.'}
          </Card>
        ) : null}
      </div>
    </PlayerShell>
  );
}

