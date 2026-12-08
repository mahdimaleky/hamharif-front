'use client';

import {
  Award,
  CheckCircle2,
  Crown,
  Gift,
  Share2,
  Sparkles,
  Target,
  Ticket,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';

import { LoyaltyTierModal } from '@/components/modals/LoyaltyTierModal';
import { RaffleTicketModal } from '@/components/modals/RaffleTicketModal';
import { ReferralInviteModal } from '@/components/modals/ReferralInviteModal';
import { SubscriptionManageModal } from '@/components/modals/SubscriptionManageModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useMissionsPage } from '@/hooks/pages/loyalty/useMissionsPage';
import { translateTier } from '@/lib/labels';
import { formatCurrencyIrr, formatJalaliDateTime, toPersianDigits } from '@/lib/utils';

/**
 * M28, M29, M30 — مأموریت‌ها، کارت روزانه و پیش‌بینی، قرعه‌کشی و اشتراک‌های پرو (Thin View)
 */
export function MissionsHubView() {
  const {
    isAuthenticated,
    activeTab,
    setActiveTab,
    account,
    quests,
    raffles,
    rewards,
    dailyTicketSummary,
    matchesForPrediction,
    effectiveMatchId,
    setSelectedMatchId,
    predictedSideIndex,
    setPredictedSideIndex,
    stakeType,
    setStakeType,
    stakePoints,
    setStakePoints,
    predictionPool,
    myPredictions,
    plans,
    activeSubscription,
    isLoading,
    claimQuestPending,
    redeemPending,
    claimTicketPending,
    submitPredictionPending,
    subscribePending,
    handleClaimQuest,
    handleRedeemReward,
    handleClaimDailyTicket,
    handleSubmitPrediction,
    handleSubscribe,
    activeRaffle,
    setActiveRaffle,
    isLoyaltyModalOpen,
    setIsLoyaltyModalOpen,
    isReferralModalOpen,
    setIsReferralModalOpen,
    isSubscriptionManageOpen,
    setIsSubscriptionManageOpen,
  } = useMissionsPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-6">
        {/* Top Loyalty Summary Banner */}
        <section className="rounded-[var(--radius-lg)] border border-hh-border bg-gradient-to-l from-hh-surface via-hh-raised/90 to-hh-bg p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="gold">باشگاه وفاداری و اشتراک</Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-hh-text">
                مأموریت‌ها، پیش‌بینی روزانه و اشتراک پرو
              </h1>
              <p className="mt-1 text-xs leading-6 text-hh-muted">
                با انجام مأموریت‌ها امتیاز و XP بگیرید، در گردونه جایزه شرکت کنید و سهمیه مسابقات رسمی را ارتقا دهید.
              </p>
            </div>
            {isAuthenticated ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsLoyaltyModalOpen(true)}
                  startIcon={<Award className="h-4 w-4 text-hh-gold" />}
                >
                  تراز وفاداری ({toPersianDigits(account?.balance ?? 0)} امتیاز)
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsReferralModalOpen(true)}
                  startIcon={<Share2 className="h-4 w-4 text-hh-purple" />}
                >
                  دعوت دوستان
                </Button>
              </div>
            ) : (
              <Link href={ROUTES.LOGIN}>
                <Button size="sm">ورود برای دریافت امتیاز</Button>
              </Link>
            )}
          </div>
        </section>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-hh-border pb-2">
          {[
            { id: 'quests', label: 'مأموریت‌ها و بن‌ها' },
            { id: 'predictions', label: 'کارت روزانه و پیش‌بینی' },
            { id: 'raffles', label: 'گردونه و جوایز' },
            { id: 'subscriptions', label: 'اشتراک ویژه بازیکن' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as 'quests' | 'predictions' | 'raffles' | 'subscriptions')
              }
              className={`whitespace-nowrap rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === tab.id
                  ? 'bg-hh-raised text-hh-purple'
                  : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <CardListSkeleton />
        ) : null}

        {/* TAB 1: QUESTS & REWARDS */}
        {activeTab === 'quests' ? (
          <div className="flex flex-col gap-5">
            {quests.length === 0 ? (
              <EmptyState
                title="مأموریت فعالی ثبت نشده"
                description="پس از ورود به حساب کاربری، مأموریت‌های روزانه و هفتگی اینجا نمایش داده می‌شوند."
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {quests.map((quest) => {
                  const pct = Math.min(
                    100,
                    Math.round((quest.currentCount / Math.max(1, quest.targetCount)) * 100),
                  );
                  return (
                    <Card key={quest.id} className="flex flex-col justify-between gap-3 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={quest.questType === 'DAILY' ? 'cyan' : 'purple'}>
                            {quest.questType === 'DAILY'
                              ? 'روزانه'
                              : quest.questType === 'WEEKLY'
                                ? 'هفتگی'
                                : 'دستاورد'}
                          </Badge>
                          <span className="hh-tabular text-xs font-bold text-hh-gold">
                            +{toPersianDigits(quest.rewardPoints)} امتیاز • +{toPersianDigits(quest.rewardXp)} XP
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-hh-text">{quest.questTitle}</h3>
                        {quest.questDescription ? (
                          <p className="mt-1 text-xs text-hh-muted">{quest.questDescription}</p>
                        ) : null}
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px] text-hh-muted">
                          <span>پیشرفت</span>
                          <span className="hh-tabular">
                            {toPersianDigits(quest.currentCount)} از{' '}
                            {toPersianDigits(quest.targetCount)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-hh-bg">
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-hh-purple to-hh-cyan"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {quest.isClaimed ? (
                        <Button size="sm" variant="secondary" disabled startIcon={<CheckCircle2 className="h-4 w-4 text-hh-green" />}>
                          پاداش دریافت شده
                        </Button>
                      ) : quest.isCompleted ? (
                        <Button
                          size="sm"
                          isLoading={claimQuestPending}
                          onClick={() => void handleClaimQuest(quest.id)}
                        >
                          دریافت جایزه مأموریت
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" disabled>
                          در حال انجام
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Loyalty Rewards Catalog */}
            {rewards.length > 0 ? (
              <Card className="p-5">
                <h2 className="text-base font-bold text-hh-text">فروشگاه بن‌های تخفیف و جوایز</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {rewards.map((reward) => (
                    <Card key={reward.id} variant="raised" className="flex flex-col justify-between gap-3 p-4">
                      <div>
                        <Badge variant="gold" className="hh-tabular">
                          {toPersianDigits(reward.pointsCost)} امتیاز
                        </Badge>
                        <h3 className="mt-2 text-sm font-bold text-hh-text">{reward.title}</h3>
                        {reward.description ? (
                          <p className="mt-1 text-xs text-hh-muted">{reward.description}</p>
                        ) : null}
                        {reward.maxDiscountRials ? (
                          <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                            سقف تخفیف: {formatCurrencyIrr(reward.maxDiscountRials)}
                          </p>
                        ) : null}
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={redeemPending}
                        disabled={!isAuthenticated || (account?.balance ?? 0) < reward.pointsCost}
                        onClick={() => void handleRedeemReward(reward.id)}
                      >
                        تبدیل امتیاز به بن تخفیف
                      </Button>
                    </Card>
                  ))}
                </div>
              </Card>
            ) : null}
          </div>
        ) : null}

        {/* TAB 2: DAILY TICKET & MATCH PREDICTIONS (M29) */}
        {activeTab === 'predictions' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-4 p-5 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Ticket className="h-5 w-5 text-hh-cyan" />
                  کارت شانس رایگان روزانه
                </h2>
                <Badge variant="cyan" className="hh-tabular">
                  {toPersianDigits(dailyTicketSummary?.totalActiveTickets ?? 0)} کارت فعال
                </Badge>
              </div>
              <p className="text-xs leading-6 text-hh-muted">
                هر روز یک کارت شانس رایگان برای پیش‌بینی نتیجه مسابقات دریافت کنید و بدون ریسک امتیاز وفاداری برنده شوید.
              </p>
              <Button
                isLoading={claimTicketPending}
                disabled={!isAuthenticated || Boolean(dailyTicketSummary?.hasClaimedToday)}
                onClick={() => void handleClaimDailyTicket()}
                startIcon={<Sparkles className="h-4 w-4" />}
              >
                {dailyTicketSummary?.hasClaimedToday
                  ? 'کارت رایگان امروز قبلاً دریافت شده است'
                  : 'دریافت کارت رایگان امروز'}
              </Button>

              <div className="mt-2 flex flex-col gap-3 border-t border-hh-border pt-4">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-hh-text">
                  <Target className="h-4 w-4 text-hh-purple" />
                  ثبت پیش‌بینی مسابقه
                </h3>

                {matchesForPrediction.length > 0 ? (
                  <div>
                    <label className="mb-1.5 block text-xs text-hh-muted">انتخاب مسابقه</label>
                    <select
                      value={effectiveMatchId}
                      onChange={(e) => setSelectedMatchId(e.target.value)}
                      className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text focus:border-hh-purple focus:outline-none"
                    >
                      {matchesForPrediction.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.matchCode} — {m.gameTitle} ({m.venueName || 'آنلاین'})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <Input
                    label="شناسه مسابقه (UUID)"
                    value={effectiveMatchId}
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                    placeholder="شناسه مسابقه را وارد کنید"
                  />
                )}

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { idx: 1, label: 'برد سمت ۱ (چالش‌گر)' },
                    { idx: 2, label: 'برد سمت ۲ (مدافع)' },
                  ].map((side) => (
                    <button
                      key={side.idx}
                      type="button"
                      onClick={() => setPredictedSideIndex(side.idx)}
                      className={`rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs font-bold transition ${predictedSideIndex === side.idx
                          ? 'border-hh-purple bg-hh-purple/15 text-hh-text'
                          : 'border-hh-border bg-hh-bg/50 text-hh-muted'
                        }`}
                    >
                      {side.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStakeType('FREE_DAILY_TICKET')}
                    className={`rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-semibold ${stakeType === 'FREE_DAILY_TICKET'
                        ? 'border-hh-cyan bg-hh-cyan/15 text-hh-cyan'
                        : 'border-hh-border bg-hh-bg/50 text-hh-muted'
                      }`}
                  >
                    با کارت رایگان روزانه
                  </button>
                  <button
                    type="button"
                    onClick={() => setStakeType('LOYALTY_POINTS')}
                    className={`rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-semibold ${stakeType === 'LOYALTY_POINTS'
                        ? 'border-hh-gold bg-hh-gold/15 text-hh-gold'
                        : 'border-hh-border bg-hh-bg/50 text-hh-muted'
                      }`}
                  >
                    با امتیاز وفاداری
                  </button>
                </div>

                {stakeType === 'LOYALTY_POINTS' ? (
                  <Input
                    label="مقدار امتیاز"
                    type="number"
                    value={stakePoints}
                    onChange={(e) => setStakePoints(e.target.value)}
                  />
                ) : null}

                {predictionPool ? (
                  <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs">
                    <p className="text-hh-muted">
                      توزیع پیش‌بینی‌ها ({toPersianDigits(predictionPool.totalPredictions)} رای):
                    </p>
                    <div className="mt-1 flex justify-between font-bold text-hh-cyan">
                      <span className="hh-tabular">
                        سمت ۱: {toPersianDigits(predictionPool.side1Percentage)}٪
                      </span>
                      <span className="hh-tabular">
                        سمت ۲: {toPersianDigits(predictionPool.side2Percentage)}٪
                      </span>
                    </div>
                  </div>
                ) : null}

                <Button
                  fullWidth
                  isLoading={submitPredictionPending}
                  disabled={!isAuthenticated || !effectiveMatchId}
                  onClick={() => void handleSubmitPrediction()}
                >
                  ثبت پیش‌بینی
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-6">
              <h2 className="text-base font-bold text-hh-text">سوابق پیش‌بینی‌های من</h2>
              {myPredictions.length === 0 ? (
                <EmptyState
                  title="پیش‌بینی فعالی ثبت نشده"
                  description="کارت رایگان خود را دریافت کرده و نتیجه مسابقه بعدی را پیش‌بینی کنید."
                />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {myPredictions.map((pred) => (
                    <div
                      key={pred.id}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-hh-text">
                          پیش‌بینی سمت {toPersianDigits(pred.predictedSideIndex)}
                        </p>
                        <p className="hh-tabular mt-0.5 text-[11px] text-hh-muted">
                          {formatJalaliDateTime(pred.createdAt)}
                        </p>
                      </div>
                      <Badge
                        variant={
                          pred.status === 'WON'
                            ? 'green'
                            : pred.status === 'LOST'
                              ? 'red'
                              : 'gold'
                        }
                      >
                        {pred.status === 'WON'
                          ? `برنده (+${toPersianDigits(pred.pointsWon ?? 0)})`
                          : pred.status === 'LOST'
                            ? 'ناموفق'
                            : 'در انتظار نتیجه'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        ) : null}

        {/* TAB 3: RAFFLES (X21) */}
        {activeTab === 'raffles' ? (
          raffles.length === 0 ? (
            <EmptyState
              title="قرعه‌کشی فعالی یافت نشد"
              description="به زودی گردونه‌های جدید وفاداری فعال خواهند شد."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {raffles.map((raffle) => (
                <Card key={raffle.id} className="flex flex-col justify-between gap-3 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-sm font-extrabold text-hh-gold">
                        <Gift className="h-4 w-4" />
                        {raffle.title}
                      </span>
                      <Badge variant={raffle.status === 'ACTIVE' ? 'green' : 'neutral'}>
                        {raffle.status === 'ACTIVE' ? 'در حال برگزاری' : raffle.status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-hh-text">جایزه: {raffle.prizeDescription}</p>
                    <p className="hh-tabular mt-1 text-[11px] text-hh-muted">
                      بلیت‌های فروخته‌شده: {toPersianDigits(raffle.totalTicketsSold)} • هزینه هر بلیت:{' '}
                      {toPersianDigits(raffle.ticketPointsCost)} امتیاز
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setActiveRaffle(raffle)}
                    startIcon={<Trophy className="h-4 w-4" />}
                  >
                    مشاهده و خرید بلیت قرعه‌کشی
                  </Button>
                </Card>
              ))}
            </div>
          )
        ) : null}

        {/* TAB 4: SUBSCRIPTIONS (M30 + X24) */}
        {activeTab === 'subscriptions' ? (
          <div className="flex flex-col gap-4">
            {activeSubscription ? (
              <Card className="flex flex-wrap items-center justify-between gap-4 border-hh-purple/50 bg-hh-purple/10 p-5">
                <div>
                  <Badge variant="green">اشتراک فعال شما</Badge>
                  <h2 className="mt-2 text-lg font-extrabold text-hh-text">
                    {activeSubscription.planName}
                  </h2>
                  <p className="hh-tabular mt-1 text-xs text-hh-muted">
                    اعتبار تا {formatJalaliDateTime(activeSubscription.endDate)}
                  </p>
                </div>
                <Button variant="secondary" onClick={() => setIsSubscriptionManageOpen(true)}>
                  مدیریت یا لغو اشتراک
                </Button>
              </Card>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <Card key={plan.id} className="flex flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <Badge variant={plan.tier === 'ELITE' ? 'pink' : plan.tier === 'PRO' ? 'purple' : 'neutral'}>
                        {translateTier(plan.tier)}
                      </Badge>
                      <Crown className="h-5 w-5 text-hh-gold" />
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-hh-text">{plan.name}</h3>
                    <p className="hh-tabular mt-1 text-xl font-extrabold text-hh-cyan">
                      {formatCurrencyIrr(plan.priceRials)}
                    </p>
                    <p className="hh-tabular text-[11px] text-hh-muted">
                      {formatCurrencyIrr(plan.priceRials, { unit: 'IRR' })} /{' '}
                      {toPersianDigits(plan.durationDays)} روز
                    </p>
                    <ul className="mt-3 flex flex-col gap-1.5 text-xs text-hh-muted">
                      <li className="hh-tabular">
                        • سقف مسابقه آنلاین روزانه: {toPersianDigits(plan.features.maxOnlineMatchesPerDay)}
                      </li>
                      <li className="hh-tabular">
                        • سقف پست ماهانه فید: {toPersianDigits(plan.features.maxPostsPerMonth)}
                      </li>
                      <li className="hh-tabular">
                        • تخفیف کارمزد: {toPersianDigits(plan.features.commissionDiscountPercent)}٪
                      </li>
                      <li>• پشتیبانی VIP: {plan.features.vipSupport ? 'دارد' : 'ندارد'}</li>
                    </ul>
                  </div>
                  <Button
                    fullWidth
                    isLoading={subscribePending}
                    disabled={!isAuthenticated || activeSubscription?.planId === plan.id}
                    onClick={() => void handleSubscribe(plan.id)}
                  >
                    {activeSubscription?.planId === plan.id ? 'طرح فعلی شما' : 'فعال‌سازی اشتراک'}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <RaffleTicketModal
        raffle={activeRaffle}
        loyaltyBalance={account?.balance ?? 0}
        onClose={() => setActiveRaffle(null)}
      />
      <LoyaltyTierModal isOpen={isLoyaltyModalOpen} onClose={() => setIsLoyaltyModalOpen(false)} />
      <ReferralInviteModal isOpen={isReferralModalOpen} onClose={() => setIsReferralModalOpen(false)} />
      <SubscriptionManageModal
        subscription={activeSubscription}
        isOpen={isSubscriptionManageOpen}
        onClose={() => setIsSubscriptionManageOpen(false)}
      />
    </PlayerShell>
  );
}
