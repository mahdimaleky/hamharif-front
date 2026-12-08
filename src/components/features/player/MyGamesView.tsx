'use client';

import { Upload } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { useMyGamesPage } from '@/hooks/pages/player/useMyGamesPage';
import { translateStatus } from '@/lib/labels';
import { cn, toPersianDigits } from '@/lib/utils';
import type { GamingPlatformEnum, SkillLevelEnum } from '@/types';

const SKILL_OPTIONS: Array<{ value: SkillLevelEnum; label: string }> = [
  { value: 'BEGINNER', label: 'تازه‌کار' },
  { value: 'INTERMEDIATE', label: 'متوسط' },
  { value: 'ADVANCED', label: 'پیشرفته' },
  { value: 'PRO', label: 'حرفه‌ای' },
];

const PLATFORM_OPTIONS: Array<{ value: GamingPlatformEnum; label: string }> = [
  { value: 'STEAM', label: 'Steam' },
  { value: 'PLAYSTATION', label: 'PlayStation' },
  { value: 'XBOX', label: 'Xbox' },
  { value: 'RIOT', label: 'Riot Games' },
  { value: 'EPIC_GAMES', label: 'Epic Games' },
  { value: 'DISCORD', label: 'Discord' },
];

/**
 * M14 — بازی‌ها و تجهیزات من (Thin View)
 */
export function MyGamesView() {
  const {
    activeTab,
    setActiveTab,
    games,
    isLoadingGames,
    isGamesError,
    refetchGames,
    profiles,
    platformAccounts,
    rankClaims,
    isLoading,
    selectedGameId,
    setSelectedGameId,
    skillLevel,
    setSkillLevel,
    inGameIdentifier,
    setInGameIdentifier,
    primaryRole,
    setPrimaryRole,
    isSavingProfile,
    handleSaveGameProfile,
    platform,
    setPlatform,
    platformUsername,
    setPlatformUsername,
    isAddingAccount,
    handleAddPlatformAccount,
    claimedTier,
    setClaimedTier,
    claimedDivision,
    setClaimedDivision,
    claimedSeason,
    setClaimedSeason,
    proofAttachmentId,
    isUploadingProof,
    isSubmittingClaim,
    handleUploadRankProof,
    handleSubmitRankClaim,
    fieldErrors,
    canManagePersonalDevices,
  } = useMyGamesPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">بازی‌ها و تجهیزات من</h1>
          <p className="text-sm text-hh-muted">اکانت‌ها، رکوردها و ابزار بازی</p>
        </div>

        {/* Tabs: بازی‌ها | اکانت‌ها | تجهیزات */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'GAMES', label: 'بازی‌ها' },
              { key: 'ACCOUNTS', label: 'اکانت‌ها' },
              { key: 'DEVICES', label: 'تجهیزات' },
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

        {activeTab === 'GAMES' ? (
          <div className="flex flex-col gap-4">
            {isLoading ? (
              <CardListSkeleton count={2} />
            ) : profiles.length === 0 ? (
              <EmptyState
                title="پروفایل بازی ثبت نشده"
                description="از فرم زیر بازی مورد علاقه‌ات را اضافه کن."
              />
            ) : (
              profiles.map((profile) => (
                <Card key={profile.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-hh-text">
                      {profile.gameTitleFa || profile.gameTitle}
                    </h2>
                    <Badge variant="green" className="hh-tabular">
                      ELO {toPersianDigits(profile.officialRankScore)}
                    </Badge>
                  </div>
                  <p className="hh-tabular text-xs text-hh-cyan">
                    نرخ برد {toPersianDigits(Math.round(profile.winRate))}٪ •{' '}
                    {toPersianDigits(profile.totalMatches)} مسابقه
                    {profile.verifiedExternalRank ? ` • رنک ${profile.verifiedExternalRank}` : ''}
                  </p>
                </Card>
              ))
            )}

            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-bold text-hh-text">افزودن / ویرایش پروفایل بازی</h2>
              <Select
                label="بازی"
                placeholder={
                  isLoadingGames
                    ? 'در حال دریافت لیست بازی‌ها...'
                    : games.length === 0
                      ? 'بازی‌ای یافت نشد'
                      : 'انتخاب بازی'
                }
                disabled={isLoadingGames || games.length === 0}
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                error={fieldErrors.gameId}
                options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
              />
              {isGamesError ? (
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3 py-2 text-xs text-hh-red">
                  <span>بارگذاری لیست بازی‌ها ناموفق بود.</span>
                  <button type="button" onClick={refetchGames} className="font-bold underline">
                    تلاش مجدد
                  </button>
                </div>
              ) : !isLoadingGames && games.length === 0 ? (
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 px-3 py-2 text-xs text-hh-gold">
                  <span>هیچ بازی فعالی از سرور دریافت نشد.</span>
                  <button type="button" onClick={refetchGames} className="font-bold underline">
                    بارگذاری مجدد
                  </button>
                </div>
              ) : null}
              <Select
                label="سطح مهارت"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevelEnum)}
                options={SKILL_OPTIONS}
              />
              <Input
                label="شناسه درون‌بازی"
                placeholder="مثلاً Arash#IR99"
                dir="ltr"
                className="text-end"
                value={inGameIdentifier}
                onChange={(e) => setInGameIdentifier(e.target.value)}
                error={fieldErrors.inGameIdentifier}
              />
              <Input
                label="نقش اصلی (اختیاری)"
                placeholder="مثلاً Striker / Rifler"
                value={primaryRole}
                onChange={(e) => setPrimaryRole(e.target.value)}
                error={fieldErrors.primaryRole}
              />
              <Button fullWidth isLoading={isSavingProfile} onClick={handleSaveGameProfile}>
                ذخیره مشخصات بازی
              </Button>
            </Card>
          </div>
        ) : null}

        {activeTab === 'ACCOUNTS' ? (
          <div className="flex flex-col gap-4">
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-bold text-hh-text">پلتفرم و اکانت متصل</h2>
              {platformAccounts.length === 0 ? (
                <p className="text-xs text-hh-muted">هنوز اکانتی متصل نشده است.</p>
              ) : (
                platformAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-hh-text">
                      {acc.platformUsername || acc.platformAccountId}
                    </span>
                    <Badge variant={acc.verified ? 'green' : 'neutral'}>{acc.platform}</Badge>
                  </div>
                ))
              )}

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <Select
                  label="پلتفرم"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as GamingPlatformEnum)}
                  error={fieldErrors.platform}
                  options={PLATFORM_OPTIONS}
                />
                <Input
                  label="نام کاربری پلتفرم"
                  placeholder="arash_pro"
                  dir="ltr"
                  className="text-end"
                  value={platformUsername}
                  onChange={(e) => setPlatformUsername(e.target.value)}
                  error={fieldErrors.platformUsername}
                />
              </div>
              <Button fullWidth isLoading={isAddingAccount} onClick={handleAddPlatformAccount}>
                اتصال اکانت پلتفرم
              </Button>
            </Card>

            {/* Rank Claim */}
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-base font-bold text-hh-text">ثبت ادعای رتبه و رنک</h2>
              <Select
                label="بازی"
                placeholder={
                  isLoadingGames
                    ? 'در حال دریافت لیست بازی‌ها...'
                    : games.length === 0
                      ? 'بازی‌ای یافت نشد'
                      : 'انتخاب بازی'
                }
                disabled={isLoadingGames || games.length === 0}
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                error={fieldErrors.gameId}
                options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  label="سطح رتبه"
                  placeholder="الماس / Diamond"
                  dir="ltr"
                  className="text-end"
                  value={claimedTier}
                  onChange={(e) => setClaimedTier(e.target.value)}
                  error={fieldErrors.claimedTier}
                />
                <Input
                  label="دیویژن"
                  placeholder="II"
                  dir="ltr"
                  className="text-end"
                  value={claimedDivision}
                  onChange={(e) => setClaimedDivision(e.target.value)}
                  error={fieldErrors.claimedDivision}
                />
                <Input
                  label="فصل"
                  placeholder="S14"
                  dir="ltr"
                  className="text-end"
                  value={claimedSeason}
                  onChange={(e) => setClaimedSeason(e.target.value)}
                  error={fieldErrors.season}
                />
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-border bg-hh-bg/60 py-3 text-xs font-medium text-hh-gold hover:border-hh-purple">
                <Upload className="h-4 w-4" />
                <span>
                  {isUploadingProof
                    ? 'در حال بارگذاری مدرک...'
                    : proofAttachmentId
                      ? 'مدرک رتبه پیوست شد ✓'
                      : 'بارگذاری مدرک رتبه (تصویر یا PDF)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="hidden"
                  onChange={(e) => handleUploadRankProof(e.target.files?.[0])}
                />
              </label>

              <Button fullWidth isLoading={isSubmittingClaim} onClick={handleSubmitRankClaim}>
                ثبت درخواست بررسی رتبه
              </Button>

              {rankClaims.length > 0 ? (
                <div className="mt-2 flex flex-col gap-2 border-t border-hh-border pt-3">
                  {rankClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex items-center justify-between text-xs text-hh-muted"
                    >
                      <span>
                        {claim.gameTitle || 'بازی'} • {claim.claimedTier}
                      </span>
                      <Badge
                        variant={
                          claim.status === 'APPROVED'
                            ? 'green'
                            : claim.status === 'REJECTED'
                              ? 'red'
                              : 'gold'
                        }
                      >
                        {translateStatus(claim.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : null}
            </Card>
          </div>
        ) : null}

        {activeTab === 'DEVICES' ? (
          <Card className="flex flex-col gap-3 p-5 text-start">
            <h2 className="text-base font-bold text-hh-text">تجهیزات شخصی</h2>
            {canManagePersonalDevices ? (
              <p className="text-xs text-hh-muted">مدیریت تجهیزات شخصی فعال است.</p>
            ) : (
              <p className="text-xs leading-6 text-hh-muted">
                مدیریت افزودن یا ویرایش دستگاه‌های شخصی به‌زودی در نسخهٔ جدید سرویس بازیکن فعال می‌شود. تجهیزات ثبت‌شده در پروفایل‌های بازی به صورت خودکار در رقابت‌های آنلاین استفاده می‌شوند.
              </p>
            )}
          </Card>
        ) : null}
      </div>
    </PlayerShell>
  );
}

