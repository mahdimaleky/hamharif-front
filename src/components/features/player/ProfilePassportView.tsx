'use client';

import {
  Edit3,
  LogOut,
  MapPin,
  Navigation,
  ShieldCheck,
  Trophy,
  Upload,
} from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { PRESET_AVATARS } from '@/hooks/pages/auth/useOnboardingPage';
import { useProfilePassportPage } from '@/hooks/pages/player/useProfilePassportPage';
import { cn, formatCurrencyIrr, formatJalali, toPersianDigits } from '@/lib/utils';
import type { PlayerPassportResponse } from '@/types';

export interface ProfilePassportViewProps {
  userId?: string;
  initialPassport?: PlayerPassportResponse | null;
}

/**
 * M13 — پاسپورت گیمر (Thin View)
 */
export function ProfilePassportView({
  userId,
  initialPassport,
}: ProfilePassportViewProps) {
  const {
    isOwnProfile,
    user,
    profileExtras,
    passport,
    avatarUrl,
    isUploadingAvatar,
    handleAvatarFileChange,
    handleSelectPresetAvatar,
    handleAvatarError,
    games,
    titles,
    wallet,
    loyalty,
    collectionItems,
    recentPosts,
    minorSafetyLimits,
    activeTab,
    setActiveTab,
    isEditingProfile,
    openProfileEditor,
    closeProfileEditor,
    draftDisplayName,
    setDraftDisplayName,
    draftBio,
    setDraftBio,
    draftBirthYear,
    setDraftBirthYear,
    draftBirthMonth,
    setDraftBirthMonth,
    draftBirthDay,
    setDraftBirthDay,
    provinces,
    cities,
    districts,
    isLoadingProvinces,
    isLoadingCities,
    isLoadingDistricts,
    selectedProvinceId,
    selectedCityId,
    selectedDistrictId,
    handleProvinceChange,
    handleCityChange,
    setSelectedDistrictId,
    draftLatitude,
    setDraftLatitude,
    draftLongitude,
    setDraftLongitude,
    isLocating,
    handleDetectLocation,
    handleSaveProfile,
    profileFieldErrors,
    isLoggingOut,
    handleLogout,
    isLoading,
  } = useProfilePassportPage({ userId, initialPassport });

  if (isLoading) {
    return (
      <PlayerShell>
        <CardListSkeleton count={3} />
      </PlayerShell>
    );
  }

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">پاسپورت گیمر</h1>
          <p className="text-sm text-hh-muted">هویت تو، در دنیای رقابت</p>
        </div>

        {/* Hero Passport Card */}
        <Card className="relative flex flex-col gap-4 p-5">
          {isOwnProfile ? (
            <div className="flex items-center justify-end gap-1.5 sm:absolute sm:end-4 sm:top-4">
              <button
                type="button"
                onClick={isEditingProfile ? closeProfileEditor : openProfileEditor}
                className="inline-flex items-center gap-1 rounded-full border border-hh-border bg-hh-bg/70 px-2.5 py-1 text-[11px] font-medium text-hh-muted transition hover:border-hh-purple hover:text-hh-text"
              >
                <Edit3 className="h-3 w-3" />
                <span>{isEditingProfile ? 'بستن' : 'ویرایش'}</span>
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1 rounded-full border border-hh-red/30 bg-hh-red/10 px-2.5 py-1 text-[11px] font-medium text-hh-red transition hover:bg-hh-red/20 disabled:opacity-50"
              >
                <LogOut className="h-3 w-3" />
                <span>{isLoggingOut ? '...' : 'خروج'}</span>
              </button>
            </div>
          ) : null}

          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-hh-purple bg-hh-bg shadow-[0_0_24px_rgba(163,106,255,0.45)] sm:h-24 sm:w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarUrl}
                alt={passport?.displayName || user?.displayName || 'گیمر'}
                onError={handleAvatarError}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-1.5 text-start">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-hh-text">
                  {user?.displayName || passport?.displayName || 'بازیکن هم‌حریف'}
                </h2>
                {user?.influencerVerified ? (
                  <ShieldCheck className="h-5 w-5 text-hh-cyan" />
                ) : null}
              </div>
              <p className="text-xs font-semibold text-hh-cyan">
                @{passport?.username || user?.username || 'player'}
                {passport?.kingOfHill ? ' • سلطان میز' : ''}
              </p>
              {profileExtras.bio ? (
                <p className="text-xs leading-6 text-hh-muted">{profileExtras.bio}</p>
              ) : null}
              {isOwnProfile &&
              (profileExtras.provinceName || profileExtras.cityName || profileExtras.districtName) ? (
                <p className="inline-flex items-center gap-1 text-xs text-hh-muted">
                  <MapPin className="h-3.5 w-3.5 text-hh-purple" />
                  <span>
                    {[profileExtras.provinceName, profileExtras.cityName, profileExtras.districtName]
                      .filter(Boolean)
                      .join('، ')}
                  </span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-hh-border pt-3 text-center">
            <div>
              <p className="text-xs text-hh-muted">رتبه رسمی</p>
              <p className="hh-tabular mt-0.5 text-base font-extrabold text-hh-gold">
                {toPersianDigits(passport?.officialRankScore ?? 1200)}
              </p>
            </div>
            <div>
              <p className="text-xs text-hh-muted">نرخ برد</p>
              <p className="hh-tabular mt-0.5 text-base font-extrabold text-hh-green">
                {toPersianDigits(Math.round(passport?.winRatePercent ?? 0))}٪
              </p>
            </div>
            <div>
              <p className="text-xs text-hh-muted">امتیاز دوستانه</p>
              <p className="hh-tabular mt-0.5 text-base font-extrabold text-hh-text">
                {toPersianDigits(passport?.casualRankScore ?? 1000)}
              </p>
            </div>
          </div>
        </Card>

        {/* Profile Edit & Location Completion Card */}
        {isOwnProfile && isEditingProfile ? (
          <Card className="flex flex-col gap-4 border-hh-purple/50 p-5 text-start">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-hh-text">
                تکمیل و ویرایش مشخصات کاربری
              </h2>
              <Badge variant="purple">پروفایل بازیکن</Badge>
            </div>

            {/* Avatar Picker & Upload */}
            <div className="flex flex-col gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3.5">
              <span className="text-xs font-bold text-hh-text">تصویر پروفایل</span>
              <div className="flex flex-wrap items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl}
                  alt="پیش‌نمایش آواتار"
                  onError={handleAvatarError}
                  className="h-16 w-16 rounded-full border-2 border-hh-purple object-cover"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_AVATARS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPresetAvatar(preset.url)}
                      className={cn(
                        'overflow-hidden rounded-lg border p-0.5 transition',
                        avatarUrl === preset.url
                          ? 'border-hh-purple ring-2 ring-hh-purple/40'
                          : 'border-hh-border hover:border-hh-purple/50',
                      )}
                      title={preset.label}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-10 w-10 rounded-md object-cover"
                      />
                    </button>
                  ))}
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-dashed border-hh-purple/50 bg-hh-purple/10 px-3 py-2 text-xs font-semibold text-hh-purple hover:bg-hh-purple/20">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isUploadingAvatar ? 'در حال بارگذاری...' : 'آپلود عکس جدید'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleAvatarFileChange(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="نام نمایشی"
                placeholder="آرش محمدی"
                value={draftDisplayName}
                onChange={(e) => setDraftDisplayName(e.target.value)}
                error={profileFieldErrors.displayName}
              />
              <Input
                label="بیوگرافی کوتاه (اختیاری)"
                placeholder="گیمر رقابتی فیفا و CS2 در تهران"
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Input
                label="سال تولد شمسی"
                placeholder="۱۳۸۰"
                inputMode="numeric"
                value={draftBirthYear}
                onChange={(e) => setDraftBirthYear(e.target.value)}
              />
              <Input
                label="ماه"
                placeholder="۰۶"
                inputMode="numeric"
                value={draftBirthMonth}
                onChange={(e) => setDraftBirthMonth(e.target.value)}
              />
              <Input
                label="روز"
                placeholder="۱۵"
                inputMode="numeric"
                value={draftBirthDay}
                onChange={(e) => setDraftBirthDay(e.target.value)}
                error={profileFieldErrors.birthDay}
              />
            </div>

            {/* Geo Location Cascading */}
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                label="استان"
                placeholder={isLoadingProvinces ? 'در حال بارگذاری...' : 'انتخاب استان'}
                value={selectedProvinceId}
                onChange={(e) => handleProvinceChange(e.target.value)}
                options={provinces.map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
              />
              <Select
                label="شهر"
                placeholder={
                  !selectedProvinceId
                    ? 'ابتدا استان را انتخاب کنید'
                    : isLoadingCities
                      ? 'در حال بارگذاری...'
                      : 'انتخاب شهر'
                }
                disabled={!selectedProvinceId || isLoadingCities}
                value={selectedCityId}
                onChange={(e) => handleCityChange(e.target.value)}
                options={cities.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
              <Select
                label="محله"
                placeholder={
                  !selectedCityId
                    ? 'ابتدا شهر را انتخاب کنید'
                    : isLoadingDistricts
                      ? 'در حال بارگذاری...'
                      : districts.length === 0
                        ? 'محله‌ای ثبت نشده'
                        : 'انتخاب محله'
                }
                disabled={!selectedCityId || isLoadingDistricts || districts.length === 0}
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
                options={districts.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
            </div>

            {/* Coordinates / GPS */}
            <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-hh-text">موقعیت جغرافیایی (اختیاری)</span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  isLoading={isLocating}
                  startIcon={<Navigation className="h-3.5 w-3.5 text-hh-cyan" />}
                  onClick={handleDetectLocation}
                >
                  دریافت موقعیت فعلی
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="عرض جغرافیایی"
                  placeholder="35.6892"
                  dir="ltr"
                  className="text-end"
                  value={draftLatitude}
                  onChange={(e) => setDraftLatitude(e.target.value)}
                  error={profileFieldErrors.latitude}
                />
                <Input
                  label="طول جغرافیایی"
                  placeholder="51.3890"
                  dir="ltr"
                  className="text-end"
                  value={draftLongitude}
                  onChange={(e) => setDraftLongitude(e.target.value)}
                  error={profileFieldErrors.longitude}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="button" onClick={handleSaveProfile} className="flex-1">
                ذخیره تغییرات پروفایل
              </Button>
              <Button type="button" variant="secondary" onClick={closeProfileEditor}>
                انصراف
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Tabs: بازی‌ها | افتخارات | درباره */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'GAMES', label: 'بازی‌ها' },
              { key: 'TITLES', label: 'افتخارات' },
              { key: 'ABOUT', label: 'درباره' },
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

        {/* Tab Body */}
        {activeTab === 'GAMES' ? (
          <div className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-hh-border bg-hh-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/shop-gear.png"
                alt="بازی‌های من"
                className="h-36 w-full object-cover opacity-75"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-start">
                <h3 className="text-lg font-extrabold text-hh-text">بازی‌های من</h3>
                <p className="text-xs text-hh-muted">
                  {games.length > 0
                    ? games.map((g) => g.gameTitleFa || g.gameTitle).join(' • ')
                    : 'پروفایل بازی‌هایت را تکمیل کن'}
                </p>
              </div>
            </div>

            {isOwnProfile ? (
              <Link href={`${ROUTES.PROFILE}/games`}>
                <Button fullWidth size="lg">
                  مدیریت بازی‌ها و تجهیزات
                </Button>
              </Link>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'TITLES' ? (
          titles.length === 0 ? (
            <EmptyState
              title="هنوز عنوانی ثبت نشده است"
              description="با قهرمانی در سالن‌ها و تورنمنت‌ها، عناوین افتخار به پاسپورتت اضافه می‌شود."
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {titles.map((title) => (
                <Card key={title.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Trophy className="h-5 w-5 text-hh-gold" />
                    <div className="text-start">
                      <p className="text-sm font-bold text-hh-text">
                        {title.titleNameFa || title.titleName}
                      </p>
                      <p className="text-xs text-hh-muted">
                        {title.gameTitleFa || title.gameTitle}
                      </p>
                    </div>
                  </div>
                  <Badge variant={title.active ? 'green' : 'neutral'} className="hh-tabular">
                    {toPersianDigits(title.defensesCount)} دفاع
                  </Badge>
                </Card>
              ))}
            </div>
          )
        ) : null}

        {activeTab === 'ABOUT' ? (
          <Card className="flex flex-col gap-2.5 p-5 text-start text-sm">
            {isOwnProfile && user?.birthDate ? (
              <div className="flex justify-between">
                <span className="text-hh-muted">تاریخ تولد</span>
                <span className="hh-tabular font-bold text-hh-text">
                  {formatJalali(user.birthDate)}
                </span>
              </div>
            ) : null}
            {isOwnProfile &&
            (profileExtras.provinceName || profileExtras.cityName || profileExtras.districtName) ? (
              <div className="flex justify-between">
                <span className="text-hh-muted">محدوده جغرافیایی</span>
                <span className="font-bold text-hh-text">
                  {[profileExtras.provinceName, profileExtras.cityName, profileExtras.districtName]
                    .filter(Boolean)
                    .join('، ')}
                </span>
              </div>
            ) : null}
            {isOwnProfile &&
            profileExtras.latitude !== undefined &&
            profileExtras.longitude !== undefined ? (
              <div className="flex justify-between">
                <span className="text-hh-muted">مختصات مکانی</span>
                <span className="hh-tabular font-bold text-hh-cyan" dir="ltr">
                  {profileExtras.latitude}, {profileExtras.longitude}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span className="text-hh-muted">مسابقات رسمی</span>
              <span className="hh-tabular font-bold text-hh-text">
                {toPersianDigits(passport?.totalOfficialMatches ?? 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-hh-muted">مسابقات دوستانه</span>
              <span className="hh-tabular font-bold text-hh-text">
                {toPersianDigits(passport?.totalCasualMatches ?? 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-hh-muted">طولانی‌ترین نوار برد</span>
              <span className="hh-tabular font-bold text-hh-cyan">
                {toPersianDigits(passport?.longestWinStreak ?? 0)}
              </span>
            </div>
          </Card>
        ) : null}

        {/* Own Profile Shortcuts */}
        {isOwnProfile ? (
          <>
            <Card className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-hh-muted">کیف پول</span>
                <span className="hh-tabular font-bold text-hh-cyan">
                  {formatCurrencyIrr(wallet?.balanceIrr ?? 0, { unit: 'IRR' })}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-hh-muted">دارایی وفاداری</span>
                <span className="hh-tabular font-bold text-hh-gold">
                  {toPersianDigits(loyalty?.balance ?? 0)} امتیاز
                </span>
              </div>
              <Link href={ROUTES.WALLET}>
                <Button fullWidth>شارژ سریع</Button>
              </Link>
            </Card>

            <div className="flex flex-col gap-2.5 text-xs font-medium text-hh-muted">
              <Card className="flex items-center justify-around px-4 py-3">
                <Link href={ROUTES.TEAMS} className="hover:text-hh-text">
                  تیم‌های من
                </Link>
                <span>/</span>
                <Link href={`${ROUTES.PROFILE}/collection`} className="hover:text-hh-text">
                  کلکسیون تأییدشده
                </Link>
              </Card>
              <Card className="flex items-center justify-around px-4 py-3">
                <Link href={ROUTES.MISSIONS} className="hover:text-hh-text">
                  مأموریت‌ها
                </Link>
                <span>/</span>
                <Link href={ROUTES.LEADERBOARD} className="hover:text-hh-text">
                  جدول قهرمانان
                </Link>
                <span>/</span>
                <Link href={ROUTES.SUPPORT} className="hover:text-hh-text">
                  پشتیبانی
                </Link>
              </Card>
            </div>
          </>
        ) : null}

        {/* Verified Collection Showcase & Recent Posts (M13 / M27) */}
        {collectionItems.length > 0 ? (
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-hh-text">ویترین کلکسیون تاییدشده</h2>
              <Badge variant="green" className="hh-tabular">
                {toPersianDigits(collectionItems.length)} آیتم
              </Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {collectionItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-hh-text">{item.itemTitle}</p>
                    <p className="text-[11px] text-hh-muted">{item.storeName}</p>
                  </div>
                  <Badge variant="cyan">تاییدشده</Badge>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        {recentPosts.length > 0 ? (
          <Card className="flex flex-col gap-2.5 p-5">
            <h2 className="text-sm font-bold text-hh-text">پست‌های اخیر در فید جامعه</h2>
            {recentPosts.map((post) => (
              <div
                key={post.id}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-3 text-xs leading-6 text-hh-muted"
              >
                {post.content}
              </div>
            ))}
          </Card>
        ) : null}

        {minorSafetyLimits ? (
          <Card className="border-hh-green/40 bg-hh-green/10 p-4 text-xs leading-6">
            <p className="font-bold text-hh-green">تنظیمات فعال محافظت خانواده</p>
            {minorSafetyLimits.weeklySpendingCapIrr ? (
              <p className="hh-tabular text-hh-text">
                سقف بودجه هفتگی: {formatCurrencyIrr(minorSafetyLimits.weeklySpendingCapIrr)}
              </p>
            ) : null}
            {minorSafetyLimits.restrictToFamilyApprovedVenues ? (
              <p className="text-hh-muted">
                محدود به مجموعه‌های دارای نشان تاییدیه خانواده
              </p>
            ) : null}
          </Card>
        ) : null}
      </div>
    </PlayerShell>
  );
}

