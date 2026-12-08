'use client';

import { Award, CheckCircle2, Play, Trophy } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { OperatorShell } from '@/components/shells/OperatorShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useOperatorRefereePage } from '@/hooks/pages/operator/useOperatorRefereePage';
import { translateStatus } from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { MatchStatusEnum } from '@/types';

const REFEREE_FILTERS: Array<{ value: MatchStatusEnum | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'همه مسابقات شعبه' },
  { value: 'SCHEDULED', label: 'زمان‌بندی‌شده' },
  { value: 'IN_PROGRESS', label: 'در حال اجرا' },
  { value: 'OFFICIALLY_COMPLETED', label: 'تاییدشده رسمی' },
  { value: 'DISPUTED', label: 'دارای اختلاف' },
];

/**
 * O04 — کنسول داوری رسمی مسابقات سالن و ثبت ELO / قهرمان سالن (Thin View)
 */
export function OperatorRefereeView() {
  const {
    activeVenueId,
    activeVenue,
    statusFilter,
    setStatusFilter,
    matches,
    selectedMatch,
    setSelectedMatchId,
    scoreSide1,
    setScoreSide1,
    scoreSide2,
    setScoreSide2,
    winningSideIndex,
    setWinningSideIndex,
    refereeNotes,
    setRefereeNotes,
    isLoading,
    checkInPending,
    startPending,
    submitPending,
    handleCheckInPlayer,
    handleStartMatch,
    handleSubmitOfficialScore,
  } = useOperatorRefereePage();

  return (
    <OperatorShell
      title="کنسول داوری مسابقه"
      subtitle={
        activeVenue
          ? `صف داوری مسابقات رسمی در ${activeVenue.venueName}`
          : 'انتخاب شعبه از نوار بالا'
      }
    >
      {!activeVenueId ? (
        <EmptyState
          title="شعبه‌ای انتخاب نشده است"
          description="برای دسترسی به صف داوری مسابقات رسمی ابتدا شعبه را انتخاب کنید."
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            {REFEREE_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === f.value
                    ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                    : 'border-hh-border bg-hh-surface text-hh-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <CardListSkeleton />
          ) : matches.length === 0 ? (
            <EmptyState
              title="مسابقه‌ای در صف داوری این فیلتر نیست"
              description="مسابقات رسمی چالش‌داده و پرداخت‌شده در سالن اینجا ظاهر می‌شوند."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-7">
                {matches.map((match) => (
                  <Card key={match.id} className="flex flex-col gap-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hh-border pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="cyan" className="hh-tabular">
                            {match.matchCode}
                          </Badge>
                          <span className="text-sm font-extrabold text-hh-text">
                            {match.gameTitle}
                          </span>
                        </div>
                        {match.scheduledStartTime ? (
                          <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                            زمان: {formatJalaliDateTime(match.scheduledStartTime)}
                          </p>
                        ) : null}
                      </div>
                      <Badge
                        variant={
                          match.status === 'OFFICIALLY_COMPLETED'
                            ? 'green'
                            : match.status === 'IN_PROGRESS'
                              ? 'cyan'
                              : 'gold'
                        }
                      >
                        {translateStatus(match.status)}
                      </Badge>
                    </div>

                    {/* Participants Check-In */}
                    <div className="flex flex-col gap-2">
                      {match.participants.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/50 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-hh-text">
                              سمت {toPersianDigits(p.sideIndex)}: {p.displayName}
                            </span>
                            <span className="ms-2 text-hh-muted">(@{p.username})</span>
                          </div>
                          {p.checkedIn ? (
                            <Badge variant="green">
                              <CheckCircle2 className="me-1 inline h-3 w-3" />
                              حاضر
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={checkInPending}
                              onClick={() => void handleCheckInPlayer(match.id, p.userId)}
                            >
                              ثبت حضور
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {match.status === 'SCHEDULED' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          isLoading={startPending}
                          onClick={() => void handleStartMatch(match.id)}
                          startIcon={<Play className="h-4 w-4" />}
                        >
                          شروع رسمی مسابقه
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        onClick={() => setSelectedMatchId(match.id)}
                        startIcon={<Trophy className="h-4 w-4" />}
                      >
                        ثبت نتیجه و امتیاز ELO
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Official Score Submission Console */}
              <div className="lg:col-span-5">
                <Card variant="raised" className="sticky top-24 flex flex-col gap-4 p-5">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-hh-text">
                    <Award className="h-5 w-5 text-hh-gold" />
                    ثبت رسمی نتیجه داور
                  </h2>

                  {!selectedMatch ? (
                    <p className="text-xs leading-6 text-hh-muted">
                      یک مسابقه را از فهرست انتخاب کنید تا امتیاز نهایی و برنده رسمی را با محاسبه فوری ELO و تاج قهرمانی سالن ثبت نمایید.
                    </p>
                  ) : (
                    <>
                      <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs">
                        <p className="hh-tabular font-bold text-hh-cyan">
                          مسابقه {selectedMatch.matchCode} — {selectedMatch.gameTitle}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="امتیاز سمت ۱"
                          type="number"
                          value={scoreSide1}
                          onChange={(e) => setScoreSide1(e.target.value)}
                        />
                        <Input
                          label="امتیاز سمت ۲"
                          type="number"
                          value={scoreSide2}
                          onChange={(e) => setScoreSide2(e.target.value)}
                        />
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-bold text-hh-text">انتخاب برنده رسمی</p>
                        <div className="grid grid-cols-2 gap-2">
                          {[1, 2].map((side) => (
                            <button
                              key={side}
                              type="button"
                              onClick={() => setWinningSideIndex(side)}
                              className={`rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs font-bold ${
                                winningSideIndex === side
                                  ? 'border-hh-green bg-hh-green/20 text-hh-green'
                                  : 'border-hh-border bg-hh-surface text-hh-muted'
                              }`}
                            >
                              برنده سمت {toPersianDigits(side)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <Input
                        label="گزارش داور (اختیاری)"
                        value={refereeNotes}
                        onChange={(e) => setRefereeNotes(e.target.value)}
                        placeholder="جزئیات داوری یا نکات انضباطی..."
                      />

                      <Button
                        fullWidth
                        isLoading={submitPending}
                        onClick={() => void handleSubmitOfficialScore()}
                      >
                        تایید قطعی نتیجه و بروزرسانی ELO
                      </Button>
                    </>
                  )}
                </Card>
              </div>
            </div>
          )}
        </div>
      )}
    </OperatorShell>
  );
}

