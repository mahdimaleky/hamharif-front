'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants';
import { useOpenLobbiesPage } from '@/hooks/pages/booking/useOpenLobbiesPage';
import { cn, formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * M11 — لابی دنگی (Split-Cost Open Lobby) (Thin View)
 */
export function OpenLobbiesView() {
  const {
    tab,
    setTab,
    lobbies,
    isLoading,
    pageNumber,
    totalPages,
    isFirst,
    hasNext,
    nextPage,
    prevPage,
    isParticipantInLobby,
    isHostOfLobby,
    isJoining,
    isLeaving,
    handleJoin,
    handleLeave,
    handleShareInvite,
  } = useOpenLobbiesPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">لابی دنگی</h1>
          <p className="text-sm text-hh-muted">
            با هم بازی کنید؛ هرکس سهم خودش را بدهد
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('OPEN')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
              tab === 'OPEN'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            لابی‌های باز
          </button>
          <button
            type="button"
            onClick={() => setTab('MINE')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
              tab === 'MINE'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            لابی من
          </button>
        </div>

        {isLoading ? (
          <CardListSkeleton count={3} />
        ) : lobbies.length === 0 ? (
          <EmptyState
            title="لابی بازی پیدا نشد"
            description="می‌توانی از صفحه رزرو سانس، یک لابی دنگی جدید بسازی."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {lobbies.map((lobby) => {
              const filled = Math.max(0, lobby.totalSlots - lobby.openSlotsCount);
              const progressPct =
                lobby.totalSlots > 0
                  ? Math.min(100, Math.round((filled / lobby.totalSlots) * 100))
                  : 0;
              const joined = isParticipantInLobby(lobby.bookingId);
              const isHost = isHostOfLobby(lobby.bookingId);

              return (
                <Card key={lobby.bookingId} className="overflow-hidden">
                  <div className="relative h-36 bg-hh-raised">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/venue-futsal.png"
                      alt={lobby.venueName}
                      className="h-full w-full object-cover opacity-75"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-start">
                      <h2 className="text-lg font-extrabold text-hh-text">
                        {lobby.venueName} • {lobby.resourceName}
                      </h2>
                      <p className="hh-tabular text-xs text-hh-muted">
                        {formatJalaliDateTime(lobby.slotStart)} • میزبان: {lobby.hostDisplayName}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-hh-muted">ظرفیت تکمیل‌شده</span>
                      <Badge variant="green" className="hh-tabular">
                        {toPersianDigits(filled)} از {toPersianDigits(lobby.totalSlots)} نفر
                      </Badge>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-hh-bg">
                      <div
                        className="h-full rounded-full bg-hh-purple"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-hh-muted">جای خالی</span>
                      <span className="hh-tabular font-bold text-hh-text">
                        {toPersianDigits(lobby.openSlotsCount)} نفر
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-hh-muted">سهم هر بازیکن</span>
                      <span className="hh-tabular font-bold text-hh-cyan">
                        {formatCurrencyIrr(lobby.sharePricePerPlayerIrr, { unit: 'IRR' })}
                      </span>
                    </div>

                    {lobby.participants.length > 0 ? (
                      <p className="text-xs text-hh-muted">
                        {lobby.participants
                          .slice(0, 3)
                          .map((p) => p.displayName)
                          .join('، ')}
                        {lobby.participants.length > 3
                          ? ` و ${toPersianDigits(lobby.participants.length - 3)} بازیکن دیگر`
                          : ''}{' '}
                        پیوسته‌اند.
                      </p>
                    ) : null}

                    {isHost ? (
                      <div className="rounded-[var(--radius-sm)] border border-hh-purple/40 bg-hh-purple/10 px-3 py-2.5 text-center text-xs font-semibold text-hh-purple">
                        شما میزبان این لابی هستید • لینک دعوت را برای دوستان بفرستید
                      </div>
                    ) : joined ? (
                      <Button
                        fullWidth
                        variant="danger"
                        isLoading={isLeaving}
                        onClick={() => handleLeave(lobby.bookingId)}
                      >
                        خروج و بازپرداخت (تا ۲ ساعت قبل سانس)
                      </Button>
                    ) : (
                      <Button
                        fullWidth
                        size="lg"
                        disabled={lobby.openSlotsCount <= 0}
                        isLoading={isJoining}
                        onClick={() => handleJoin(lobby.bookingId)}
                      >
                        پرداخت سهم و پیوستن
                      </Button>
                    )}

                    <div className="flex items-center justify-center gap-4 pt-1 text-xs text-hh-purple">
                      <button
                        type="button"
                        onClick={() => handleShareInvite(lobby.bookingId)}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <span>اشتراک لینک دعوت</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Card className="border-hh-gold/35 p-4 text-center text-xs leading-6 text-hh-gold">
          اگر لابی تا مهلت تعیین‌شده (۲ ساعت پیش از شروع سانس) پر نشود، تمام سهم‌های پرداخت‌شده به صورت خودکار به کیف پول بازگردانده می‌شود.
        </Card>

        <Link href={ROUTES.VENUES} className="text-center text-xs text-hh-purple hover:underline">
          ساخت لابی دنگی جدید از صفحه مجموعه‌ها
        </Link>

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-4">
            <Button variant="secondary" size="sm" disabled={isFirst} onClick={prevPage}>
              قبلی
            </Button>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(pageNumber + 1)} از {toPersianDigits(totalPages)}
            </span>
            <Button variant="secondary" size="sm" disabled={!hasNext} onClick={nextPage}>
              بعدی
            </Button>
          </div>
        ) : null}
      </div>
    </PlayerShell>
  );
}

