'use client';

import { Banknote, Gamepad2, Gift, Paperclip, Trophy } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAdminFinancePage } from '@/hooks/pages/admin/useAdminFinancePage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type {
  GameCategoryEnum,
  GameGenreEnum,
  QuestTargetTypeEnum,
  QuestTypeEnum,
  RewardTypeEnum,
  SubscriptionTargetEnum,
  SubscriptionTierEnum,
} from '@/types';

import { ADMIN_CONSOLE_NAV } from './admin-nav';

/**
 * A06–A08 — تسویه‌حساب‌ها، کاتالوگ بازی، مأموریت/گردونه و استارلیگ/رویدادها (Thin View)
 */
export function AdminFinanceView() {
  const {
    activeTab,
    setActiveTab,
    activeNavHref,
    hasLoadError,
    loadErrorMessage,
    refetchAll,
    settlements,
    games,
    raffles,
    rewards,
    adminTournaments,
    adminEvents,
    isLoading,
    approvingSettlementId,
    setApprovingSettlementId,
    payoutTrackingCode,
    setPayoutTrackingCode,
    rejectReason,
    setRejectReason,
    isUploadingReceipt,
    handleUploadReceipt,
    handleApproveSettlement,
    handleRejectSettlement,
    gameTitle,
    setGameTitle,
    gameTitleFa,
    setGameTitleFa,
    gameCategory,
    setGameCategory,
    gameGenre,
    setGameGenre,
    handleCreateGame,
    questCode,
    setQuestCode,
    questTitle,
    setQuestTitle,
    questType,
    setQuestType,
    questTargetType,
    setQuestTargetType,
    questTargetCount,
    setQuestTargetCount,
    questRewardPoints,
    setQuestRewardPoints,
    handleCreateQuest,
    raffleTitle,
    setRaffleTitle,
    rafflePrize,
    setRafflePrize,
    raffleCost,
    setRaffleCost,
    handleCreateRaffle,
    handleDrawRaffle,
    starTitle,
    setStarTitle,
    starGameId,
    setStarGameId,
    starPrizeToman,
    setStarPrizeToman,
    handleCreateStarTournament,
    handleGenerateAdminBracket,
    handleCancelAdminTournament,
    rewardTitle,
    setRewardTitle,
    rewardPointsCost,
    setRewardPointsCost,
    rewardType,
    setRewardType,
    handleCreateReward,
    planName,
    setPlanName,
    planCode,
    setPlanCode,
    planTarget,
    setPlanTarget,
    planTier,
    setPlanTier,
    planPriceToman,
    setPlanPriceToman,
    handleCreatePlan,
    handleCancelAdminEvent,
    actionPending,
  } = useAdminFinancePage();

  return (
    <ConsoleShell
      consoleTitle="کنسول مدیریت پلتفرم"
      roleHeaderLabel="مدیر کل"
      pageTitle="تسویه‌ها، کاتالوگ بازی‌ها و استارلیگ"
      pageSubtitle="تایید تسویه بانکی مجموعه‌ها، مدیریت بازی‌ها و مأموریت‌ها و برگزاری تورنمنت کشوری"
      navItems={ADMIN_CONSOLE_NAV}
      activeNavHref={activeNavHref}
      requiredRole="ADMIN"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2 border-b border-hh-border pb-2">
          {[
            { id: 'settlements', label: 'تسویه‌حساب‌های بانکی' },
            { id: 'catalog_loyalty', label: 'بازی‌ها، مأموریت و گردونه' },
            { id: 'events_leagues', label: 'استارلیگ و رویدادها' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as 'settlements' | 'catalog_loyalty' | 'events_leagues')
              }
              className={`rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === tab.id
                  ? 'bg-hh-raised text-hh-purple'
                  : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {hasLoadError ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 border-hh-red/40 bg-hh-red/10 p-4 text-xs text-hh-red">
            <span>خطا در دریافت داده‌های مالی: {loadErrorMessage}</span>
            <Button size="sm" variant="danger" onClick={refetchAll}>
              تلاش مجدد
            </Button>
          </Card>
        ) : null}

        {isLoading ? <CardListSkeleton /> : null}

        {/* A06: SETTLEMENTS */}
        {activeTab === 'settlements' ? (
          <div className="flex flex-col gap-3">
            {settlements.length === 0 ? (
              <EmptyState title="درخواست تسویه‌ای ثبت نشده" />
            ) : (
              settlements.map((s) => (
                <Card key={s.id} className="flex flex-col gap-3 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-extrabold text-hh-text">{s.venueName}</span>
                      <p className="hh-tabular mt-1 text-hh-gold">
                        مبلغ: {formatCurrencyIrr(s.amountIrr, { unit: 'IRR' })} • شبا: {s.shebaNumber}
                      </p>
                    </div>
                    <Badge variant={s.status === 'SETTLED' ? 'green' : s.status === 'REJECTED' ? 'red' : 'gold'}>
                      {translateStatus(s.status)}
                    </Badge>
                  </div>

                  {approvingSettlementId === s.id ? (
                    <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-bg/70 p-3">
                      <Input
                        label="کد پیگیری پایا / ساتنا"
                        value={payoutTrackingCode}
                        onChange={(e) => setPayoutTrackingCode(e.target.value)}
                      />
                      <label className="inline-flex cursor-pointer items-center gap-2 text-hh-cyan">
                        <Paperclip className="h-4 w-4" />
                        <span>
                          {isUploadingReceipt ? 'در حال آپلود رسید...' : 'آپلود تصویر رسید واریز (اختیاری)'}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUploadReceipt(f);
                          }}
                        />
                      </label>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          isLoading={actionPending}
                          onClick={handleApproveSettlement}
                        >
                          تایید و واریز نهایی
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setApprovingSettlementId(null)}
                        >
                          انصراف
                        </Button>
                      </div>
                    </div>
                  ) : s.status === 'PENDING' ? (
                    <div className="flex flex-wrap items-end gap-2">
                      <Button
                        size="sm"
                        onClick={() => setApprovingSettlementId(s.id)}
                        startIcon={<Banknote className="h-4 w-4" />}
                      >
                        تایید و ثبت کد پیگیری
                      </Button>
                      <div className="w-56">
                        <Input
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="دلیل رد (اختیاری)"
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleRejectSettlement(s.id)}
                      >
                        رد
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))
            )}
          </div>
        ) : null}

        {/* A07: GAMES, QUESTS & RAFFLES */}
        {activeTab === 'catalog_loyalty' ? (
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Gamepad2 className="h-4 w-4 text-hh-cyan" />
                افزودن بازی به کاتالوگ رسمی
              </h2>
              <Input
                label="نام انگلیسی بازی"
                value={gameTitle}
                onChange={(e) => setGameTitle(e.target.value)}
                placeholder="FC 25"
              />
              <Input
                label="نام فارسی بازی"
                value={gameTitleFa}
                onChange={(e) => setGameTitleFa(e.target.value)}
                placeholder="اف‌سی ۲۵"
              />
              <select
                value={gameCategory}
                onChange={(e) => setGameCategory(e.target.value as GameCategoryEnum)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="DIGITAL_VIDEO_GAME">ویدیوگیم دیجیتال</option>
                <option value="PHYSICAL_SPORT">ورزش سالنی فیزیکی</option>
                <option value="TABLETOP_BOARD_GAME">بردگیم و میز بازی</option>
                <option value="VR_EXPERIENCE">واقعیت مجازی</option>
              </select>
              <select
                value={gameGenre}
                onChange={(e) => setGameGenre(e.target.value as GameGenreEnum)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="SPORTS">ورزشی</option>
                <option value="SHOOTER">شوتر</option>
                <option value="STRATEGY">استراتژی</option>
                <option value="FIGHTING">مبارزه‌ای</option>
                <option value="RACING">مسابقه‌ای</option>
                <option value="TABLE_TENNIS">تنیس روی میز</option>
                <option value="BILLIARDS">بیلیارد و اسنوکر</option>
                <option value="BOARD_GAME">بردگیم</option>
                <option value="FUTSAL">فوتسال</option>
                <option value="OTHER">سایر</option>
              </select>
              <Button isLoading={actionPending} onClick={handleCreateGame}>
                ثبت بازی
              </Button>
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-bold text-hh-text">تعریف مأموریت وفاداری</h2>
              <Input
                label="کد سیستمی یکتا"
                value={questCode}
                onChange={(e) => setQuestCode(e.target.value)}
                placeholder="DAILY_WIN_3"
              />
              <Input
                label="عنوان فارسی مأموریت"
                value={questTitle}
                onChange={(e) => setQuestTitle(e.target.value)}
                placeholder="۳ برد رسمی در روز"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={questType}
                  onChange={(e) => setQuestType(e.target.value as QuestTypeEnum)}
                  className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="DAILY">روزانه</option>
                  <option value="WEEKLY">هفتگی</option>
                  <option value="MILESTONE">دستاورد</option>
                </select>
                <select
                  value={questTargetType}
                  onChange={(e) => setQuestTargetType(e.target.value as QuestTargetTypeEnum)}
                  className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="MATCH_PLAY">تعداد بازی</option>
                  <option value="MATCH_WIN">تعداد برد</option>
                  <option value="VENUE_CHECKIN">حضور در سالن</option>
                  <option value="MATCH_PREDICTION">پیش‌بینی</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="تعداد هدف"
                  type="number"
                  value={questTargetCount}
                  onChange={(e) => setQuestTargetCount(e.target.value)}
                />
                <Input
                  label="پاداش امتیاز"
                  type="number"
                  value={questRewardPoints}
                  onChange={(e) => setQuestRewardPoints(e.target.value)}
                />
              </div>
              <Button isLoading={actionPending} onClick={handleCreateQuest}>
                ایجاد مأموریت
              </Button>
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Gift className="h-4 w-4 text-hh-gold" />
                گردونه و قرعه‌کشی (`SecureRandom`)
              </h2>
              <Input
                label="عنوان قرعه‌کشی"
                value={raffleTitle}
                onChange={(e) => setRaffleTitle(e.target.value)}
                placeholder="قرعه‌کشی کنسول PS5"
              />
              <Input
                label="شرح جایزه"
                value={rafflePrize}
                onChange={(e) => setRafflePrize(e.target.value)}
                placeholder="یک دستگاه پلی‌استیشن ۵"
              />
              <Input
                label="هزینه هر بلیت (امتیاز)"
                type="number"
                value={raffleCost}
                onChange={(e) => setRaffleCost(e.target.value)}
              />
              <Button isLoading={actionPending} onClick={handleCreateRaffle}>
                ساخت قرعه‌کشی جدید
              </Button>

              <div className="mt-2 flex flex-col gap-2 border-t border-hh-border pt-2">
                {raffles.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-hh-border bg-hh-bg/60 p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-hh-text">{r.title}</p>
                      {r.winnerTicketNumber ? (
                        <p className="hh-tabular text-[11px] text-hh-green">
                          برنده: #{toPersianDigits(r.winnerTicketNumber)}
                        </p>
                      ) : null}
                    </div>
                    {r.status === 'ACTIVE' ? (
                      <Button
                        size="sm"
                        isLoading={actionPending}
                        onClick={() => handleDrawRaffle(r.id)}
                      >
                        قرعه‌کشی
                      </Button>
                    ) : (
                      <Badge variant="neutral">{translateStatus(r.status)}</Badge>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-3">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-hh-text">
                    ایجاد جایزه / بن وفاداری ({toPersianDigits(rewards.length)} فعال)
                  </h3>
                  <Input
                    label="عنوان جایزه"
                    value={rewardTitle}
                    onChange={(e) => setRewardTitle(e.target.value)}
                    placeholder="بن تخفیف ۵۰ هزار تومانی"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="هزینه امتیاز"
                      type="number"
                      value={rewardPointsCost}
                      onChange={(e) => setRewardPointsCost(e.target.value)}
                    />
                    <select
                      value={rewardType}
                      onChange={(e) => setRewardType(e.target.value as RewardTypeEnum)}
                      className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2 text-xs text-hh-text"
                    >
                      <option value="DISCOUNT_VOUCHER">بن تخفیف</option>
                      <option value="FREE_HOURS">ساعت بازی رایگان</option>
                      <option value="VIP_PASS">پاس VIP</option>
                    </select>
                  </div>
                  <Button size="sm" isLoading={actionPending} onClick={handleCreateReward}>
                    ثبت جایزه وفاداری
                  </Button>
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-hh-text">تعریف طرح اشتراک ویژه</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="نام طرح"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      placeholder="اشتراک حرفه‌ای بازیکن - ماهانه"
                    />
                    <Input
                      label="کد یکتا"
                      value={planCode}
                      onChange={(e) => setPlanCode(e.target.value)}
                      placeholder="PLAYER_PRO_30"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={planTarget}
                      onChange={(e) => setPlanTarget(e.target.value as SubscriptionTargetEnum)}
                      className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-2 py-2 text-xs text-hh-text"
                    >
                      <option value="PLAYER">بازیکن</option>
                      <option value="VENUE">مجموعه</option>
                    </select>
                    <select
                      value={planTier}
                      onChange={(e) => setPlanTier(e.target.value as SubscriptionTierEnum)}
                      className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-2 py-2 text-xs text-hh-text"
                    >
                      <option value="PRO">حرفه‌ای</option>
                      <option value="ELITE">نخبه</option>
                    </select>
                    <Input
                      label="قیمت (تومان)"
                      type="number"
                      value={planPriceToman}
                      onChange={(e) => setPlanPriceToman(e.target.value)}
                    />
                  </div>
                  <Button size="sm" isLoading={actionPending} onClick={handleCreatePlan}>
                    انتشار طرح اشتراک
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        ) : null}

        {/* A08: STAR LEAGUE & EVENTS */}
        {activeTab === 'events_leagues' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Trophy className="h-4 w-4 text-hh-gold" />
                ایجاد تورنمنت کشوری استارلیگ
              </h2>
              <Input
                label="عنوان لیگ رسمی"
                value={starTitle}
                onChange={(e) => setStarTitle(e.target.value)}
                placeholder="استارلیگ کشوری هم‌حریف"
              />
              <select
                value={starGameId}
                onChange={(e) => setStarGameId(e.target.value)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="">انتخاب بازی...</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.titleFa || g.title}
                  </option>
                ))}
              </select>
              <Input
                label="جایزه کل (تومان)"
                type="number"
                value={starPrizeToman}
                onChange={(e) => setStarPrizeToman(e.target.value)}
              />
              <Button isLoading={actionPending} onClick={handleCreateStarTournament}>
                ایجاد تورنمنت کشوری
              </Button>
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-hh-text">تورنمنت‌های استارلیگ و رویدادها</h2>
              {adminTournaments.map((trn) => (
                <div
                  key={trn.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-hh-gold">{trn.title}</span>
                    <p className="text-hh-muted">
                      {trn.gameTitle} • {translateStatus(trn.status)}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      isLoading={actionPending}
                      onClick={() => handleGenerateAdminBracket(trn.id)}
                    >
                      تولید براکت
                    </Button>
                    {trn.status !== 'CANCELLED' ? (
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={actionPending}
                        onClick={() => handleCancelAdminTournament(trn.id)}
                      >
                        لغو
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
              {adminEvents.length === 0 ? (
                <EmptyState title="رویدادی ثبت نشده است" />
              ) : (
                adminEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-hh-text">{ev.title}</span>
                      <p className="text-hh-muted">{ev.venueName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={ev.status === 'PUBLISHED' ? 'green' : 'gold'}>
                        {translateStatus(ev.status)}
                      </Badge>
                      {ev.status !== 'CANCELLED' ? (
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={actionPending}
                          onClick={() => handleCancelAdminEvent(ev.id)}
                        >
                          لغو رویداد
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </Card>
          </div>
        ) : null}
      </div>
    </ConsoleShell>
  );
}

