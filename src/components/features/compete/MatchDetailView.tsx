'use client';

import { Flag, MessageCircle, Share2, Upload } from 'lucide-react';
import Link from 'next/link';

import { MatchDisputeModal } from '@/components/modals/MatchDisputeModal';
import { RevengeDuelModal } from '@/components/modals/RevengeDuelModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useMatchDetailPage } from '@/hooks/pages/compete/useMatchDetailPage';
import { translateStatus } from '@/lib/labels';
import { cn, formatCurrencyIrr, toPersianDigits } from '@/lib/utils';

export interface MatchDetailViewProps {
  matchId: string;
}

/**
 * M19 & M20 — نتیجه و تأیید مسابقه + برد، انتقام (X09)، اعتراض (X13) و خاطرات (Thin View)
 */
export function MatchDetailView({ matchId }: MatchDetailViewProps) {
  const {
    match,
    story,
    memorials,
    matchChat,
    isLoading,
    activeTab,
    setActiveTab,
    myScore,
    setMyScore,
    opponentScore,
    setOpponentScore,
    scoreProofAttachmentId,
    isUploadingScoreProof,
    isSubmittingScore,
    isConfirmingScore,
    isPayingShare,
    memorialCaption,
    setMemorialCaption,
    isUploadingMemorial,
    isCompleted,
    isLoser,
    isChallenger,
    isDefender,
    isActionPending,
    handleAcceptMatch,
    handleRejectMatch,
    handleCancelMatch,
    handleForfeitMatch,
    handleUploadScoreProof,
    handleSubmitCasualScore,
    handleConfirmScore,
    handlePayShare,
    handleUploadMemorial,
    handleReportMemorial,
    revengeModal,
    disputeModal,
  } = useMatchDetailPage(matchId);

  if (isLoading) {
    return (
      <PlayerShell>
        <CardListSkeleton count={3} />
      </PlayerShell>
    );
  }

  if (!match) {
    return (
      <PlayerShell>
        <EmptyState title="مسابقه پیدا نشد" description="شناسه مسابقه معتبر نیست." />
      </PlayerShell>
    );
  }

  const p1 = match.participants[0];
  const p2 = match.participants[1];

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">
            {isCompleted ? 'برد، انتقام و خاطرات' : 'نتیجه و تأیید مسابقه'}
          </h1>
          <p className="hh-tabular text-xs text-hh-muted">
            {match.gameTitle || 'مسابقه'} / {match.matchCode} • {translateStatus(match.matchMode)}
          </p>
        </div>

        {/* Tabs: نتیجه | چت | مدارک */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'RESULT', label: 'نتیجه' },
              { key: 'CHAT', label: 'چت' },
              { key: 'PROOFS', label: 'مدارک' },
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

        {/* Result Tab */}
        {activeTab === 'RESULT' ? (
          <div className="flex flex-col gap-4">
            {/* Scoreboard */}
            <Card className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex w-full items-center justify-around gap-3">
                <span className="text-lg font-extrabold text-hh-text">
                  {p1?.displayName || 'بازیکن ۱'}
                </span>
                <span className="hh-tabular text-3xl font-extrabold text-hh-gold">
                  {toPersianDigits(match.scoreSide1 ?? 0)} :{' '}
                  {toPersianDigits(match.scoreSide2 ?? 0)}
                </span>
                <span className="text-lg font-extrabold text-hh-text">
                  {p2?.displayName || 'بازیکن ۲'}
                </span>
              </div>
              <Badge variant={isCompleted ? 'green' : 'gold'}>
                {translateStatus(match.status)}
              </Badge>
              {match.winnerDisplayName ? (
                <p className="text-sm font-bold text-hh-green">
                  پیروزی برای {match.winnerDisplayName}!
                </p>
              ) : null}
            </Card>

            {/* Challenge Accept / Reject / Cancel Controls */}
            {match.status === 'CHALLENGED' ? (
              <Card className="flex flex-col gap-3 p-4">
                <p className="text-sm font-bold text-hh-text">
                  {isDefender
                    ? 'چالش جدید برای شما ثبت شده است؛ آیا می‌پذیرید؟'
                    : 'دعوت مسابقه در انتظار پاسخ حریف است'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {isDefender ? (
                    <>
                      <Button isLoading={isActionPending} onClick={() => void handleAcceptMatch()}>
                        پذیرش چالش
                      </Button>
                      <Button
                        variant="danger"
                        isLoading={isActionPending}
                        onClick={() => void handleRejectMatch()}
                      >
                        رد چالش
                      </Button>
                    </>
                  ) : null}
                  {isChallenger ? (
                    <Button
                      variant="danger"
                      isLoading={isActionPending}
                      onClick={() => void handleCancelMatch()}
                    >
                      لغو چالش ارسالی
                    </Button>
                  ) : null}
                </div>
              </Card>
            ) : null}

            {/* Forfeit Option for Active Match */}
            {match.status === 'ACCEPTED' ||
            match.status === 'SCHEDULED' ||
            match.status === 'IN_PROGRESS' ? (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="ghost"
                  isLoading={isActionPending}
                  onClick={() => void handleForfeitMatch()}
                >
                  انصراف (واگذاری نتیجه به حریف)
                </Button>
              </div>
            ) : null}

            {/* Official Match Share Payment */}
            {match.status === 'WAITING_FOR_PAYMENTS' ? (
              <Card className="flex flex-col gap-3 p-4">
                <p className="text-sm font-bold text-hh-text">پرداخت سهم مسابقه رسمی</p>
                {match.totalCostIrr ? (
                  <p className="hh-tabular text-xs text-hh-cyan">
                    سهم هر نفر: {formatCurrencyIrr(Math.round(match.totalCostIrr / 2), { unit: 'IRR' })}
                  </p>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    isLoading={isPayingShare}
                    onClick={() => handlePayShare('WALLET')}
                  >
                    پرداخت از کیف پول
                  </Button>
                  <Button
                    variant="secondary"
                    isLoading={isPayingShare}
                    onClick={() => handlePayShare('PAYMENT_GATEWAY')}
                  >
                    درگاه بانکی
                  </Button>
                </div>
              </Card>
            ) : null}

            {/* Submit Casual Score */}
            {match.matchMode === 'ONLINE_CASUAL' &&
            (match.status === 'ACCEPTED' || match.status === 'IN_PROGRESS') ? (
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-base font-bold text-hh-text">ثبت نتیجه و اسکرین‌شات</h2>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="امتیاز من"
                    dir="ltr"
                    className="hh-tabular text-center"
                    value={myScore}
                    onChange={(e) => setMyScore(e.target.value)}
                  />
                  <Input
                    label="امتیاز حریف"
                    dir="ltr"
                    className="hh-tabular text-center"
                    value={opponentScore}
                    onChange={(e) => setOpponentScore(e.target.value)}
                  />
                </div>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-border bg-hh-bg/60 py-3 text-xs font-medium text-hh-green hover:border-hh-purple">
                  <Upload className="h-4 w-4" />
                  <span>
                    {isUploadingScoreProof
                      ? 'در حال بارگذاری تصویر...'
                      : scoreProofAttachmentId
                        ? 'تصویر نتیجه پیوست شد ✓'
                        : 'بارگذاری اسکرین‌شات نتیجه بازی'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadScoreProof(e.target.files?.[0])}
                  />
                </label>
                <Button
                  fullWidth
                  size="lg"
                  isLoading={isSubmittingScore}
                  onClick={handleSubmitCasualScore}
                >
                  ثبت نتیجه و ارسال برای تأیید
                </Button>
              </Card>
            ) : null}

            {/* Confirm / Reject Submitted Score */}
            {match.status === 'CONFIRMATION_PENDING' ? (
              <Card className="flex flex-col gap-3 p-4">
                <p className="text-sm font-bold text-hh-gold">
                  حریف نتیجه را ثبت کرده است؛ آیا تأیید می‌کنید؟
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    isLoading={isConfirmingScore}
                    onClick={() => handleConfirmScore(true)}
                  >
                    تأیید نتیجه
                  </Button>
                  <Button
                    variant="danger"
                    isLoading={isConfirmingScore}
                    onClick={() => handleConfirmScore(false)}
                  >
                    رد و ارسال به داوری
                  </Button>
                </div>
              </Card>
            ) : null}

            {/* Victory Story & Revenge Duel (M20 / X09) */}
            {isCompleted ? (
              <div className="flex flex-col gap-3">
                {story?.storyCardUrl ? (
                  <a href={story.storyCardUrl} target="_blank" rel="noopener noreferrer">
                    <Button fullWidth startIcon={<Share2 className="h-4 w-4" />}>
                      اشتراک کارت استوری
                    </Button>
                  </a>
                ) : null}

                {revengeModal.isWindowActive && isLoser ? (
                  <Card className="flex flex-col gap-3 border-hh-gold/40 p-4">
                    <p className="text-sm font-bold text-hh-text">
                      فرصت دوباره برای حریف شکست‌خورده
                    </p>
                    <Button fullWidth onClick={revengeModal.openModal}>
                      درخواست دوئل انتقام (پنجره ۳۰ دقیقه‌ای)
                    </Button>
                  </Card>
                ) : null}
              </div>
            ) : null}

            <button
              type="button"
              onClick={disputeModal.openModal}
              className="text-center text-xs font-semibold text-hh-purple hover:underline"
            >
              اعتراض به نتیجه / شرح اختلاف و بارگذاری مدرک
            </button>
          </div>
        ) : null}

        {/* Chat Tab */}
        {activeTab === 'CHAT' ? (
          <Card className="flex flex-col gap-3 p-5 text-start">
            <h2 className="text-base font-bold text-hh-text">اتاق گفت‌وگوی مسابقه</h2>
            {matchChat?.status === 'READ_ONLY' ? (
              <div className="rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-bg/60 p-3 text-xs text-hh-gold">
                ۲۴ ساعت از پایان مسابقه گذشته و این اتاق در حالت بایگانی (فقط خواندنی) است.
              </div>
            ) : null}
            <Link href={matchChat ? `${ROUTES.CHAT}?conversation=${matchChat.id}` : ROUTES.CHAT}>
              <Button fullWidth startIcon={<MessageCircle className="h-4 w-4" />}>
                باز کردن اتاق چت مسابقه
              </Button>
            </Link>
          </Card>
        ) : null}

        {/* Proofs & Memorials Tab (M20) */}
        {activeTab === 'PROOFS' ? (
          <div className="flex flex-col gap-4">
            {isCompleted ? (
              <Card className="flex flex-col gap-3 p-4">
                <h2 className="text-base font-bold text-hh-text">ثبت خاطره مسابقه</h2>
                <Input
                  label="توضیح تصویر یادگاری (اختیاری)"
                  placeholder="یک برد فراموش‌نشدنی..."
                  value={memorialCaption}
                  onChange={(e) => setMemorialCaption(e.target.value)}
                />
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-border bg-hh-bg/60 py-3 text-xs font-medium text-hh-purple hover:border-hh-purple">
                  <Upload className="h-4 w-4" />
                  <span>{isUploadingMemorial ? 'در حال ثبت خاطره...' : 'آپلود تصویر یادگاری'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadMemorial(e.target.files?.[0])}
                  />
                </label>
              </Card>
            ) : null}

            {memorials.length === 0 ? (
              <EmptyState
                title="تصویر یادگاری ثبت نشده است"
                description="پس از پایان مسابقه می‌توانی تصاویر یادگاری را در گالری خاطرات ثبت کنی."
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {memorials.map((photo) => (
                  <Card key={photo.id} className="overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.photoUrl}
                      alt={photo.caption || 'خاطره مسابقه'}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 p-3 text-xs">
                      <span className="truncate text-hh-text">
                        {photo.caption || 'تصویر یادگاری'}
                      </span>
                      {/* Report content allowed ONLY on match memorial photos per §6.2 */}
                      <button
                        type="button"
                        onClick={() => handleReportMemorial(photo.id)}
                        className="inline-flex shrink-0 items-center gap-1 text-hh-red hover:underline"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>گزارش محتوا</span>
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : null}

        <RevengeDuelModal match={match} controller={revengeModal} />
        <MatchDisputeModal match={match} controller={disputeModal} />
      </div>
    </PlayerShell>
  );
}

