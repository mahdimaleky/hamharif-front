'use client';

import { ShieldAlert, Upload } from 'lucide-react';

import { AuthShell } from '@/components/shells/AuthShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { PRESET_AVATARS, useOnboardingPage } from '@/hooks/pages/auth/useOnboardingPage';
import { cn, toPersianDigits } from '@/lib/utils';
import type { GamingPlatformEnum, SkillLevelEnum } from '@/types';

const SKILL_OPTIONS: Array<{ value: SkillLevelEnum; label: string }> = [
  { value: 'BEGINNER', label: 'تازه‌کار' },
  { value: 'INTERMEDIATE', label: 'متوسط' },
  { value: 'ADVANCED', label: 'پیشرفته' },
  { value: 'PRO', label: 'حرفه‌ای' },
];

const PLATFORM_OPTIONS: Array<{ value: GamingPlatformEnum; label: string }> = [
  { value: 'PLAYSTATION', label: 'PlayStation' },
  { value: 'STEAM', label: 'Steam' },
  { value: 'RIOT', label: 'Riot Games' },
  { value: 'XBOX', label: 'Xbox' },
  { value: 'EPIC_GAMES', label: 'Epic Games' },
  { value: 'DISCORD', label: 'Discord' },
];

/**
 * M03 — ساخت هویت بازیکن و آنبوردینگ ۳ مرحله‌ای (Thin View)
 */
export function OnboardingView() {
  const {
    step,
    setStep,
    identityForm,
    selectedAvatarUrl,
    displayAvatarUrl,
    setSelectedAvatarUrl,
    handleAvatarError,
    isUploadingAvatar,
    handleAvatarFileChange,
    games,
    isLoadingGames,
    isGamesError,
    refetchGames,
    selectedGameId,
    setSelectedGameId,
    skillLevel,
    setSkillLevel,
    inGameIdentifier,
    setInGameIdentifier,
    platform,
    setPlatform,
    platformUsername,
    setPlatformUsername,
    computedAge,
    isMandatoryGuardianAge,
    isMinorUnder18,
    isSavingStep2,
    step2FieldErrors,
    handleStep1Submit,
    handleStep2Submit,
    handleSkipToStep3,
    handleFinish,
  } = useOnboardingPage();

  const progressWidth = step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full';
  const stepTitle =
    step === 1
      ? '۱ از ۳ • اطلاعات هویت و کنترل سنی'
      : step === 2
        ? '۲ از ۳ • بازی‌ها و حساب‌های بازی'
        : '۳ از ۳ • آماده‌سازی ورود و کنترل سنی';

  return (
    <AuthShell
      heroTitle="هویت گیمری‌ات را بساز"
      heroSubtitle="پاسپورت رسمی رقابت، رنک بازی‌ها و تنظیمات محافظت خانواده در چند لحظه."
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2 text-start">
          <h1 className="text-2xl font-extrabold text-hh-text">ساخت هویت بازیکن</h1>
          <p className="text-xs font-medium text-hh-muted">{stepTitle}</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-hh-bg">
            <div className={cn('h-full rounded-full bg-hh-purple transition-all', progressWidth)} />
          </div>
        </div>

        {/* Step 1: Identity, Avatar, Jalali Birth Date & Referral */}
        {step === 1 ? (
          <form onSubmit={handleStep1Submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              {/* Live Preview of Selected or Uploaded Avatar */}
              <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-hh-border bg-hh-bg/60 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={displayAvatarUrl}
                  alt="پیش‌نمایش تصویر پروفایل"
                  onError={handleAvatarError}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-hh-purple object-cover"
                />
                <div className="flex flex-col gap-1 text-start">
                  <span className="text-xs font-bold text-hh-text">تصویر پروفایل انتخاب‌شده</span>
                  <span className="text-[11px] text-hh-muted">
                    می‌توانید یکی از آواتارهای آماده را انتخاب کنید یا تصویر شخصی بارگذاری نمایید.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {PRESET_AVATARS.map((avatar) => (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedAvatarUrl(avatar.url)}
                    className={cn(
                      'overflow-hidden rounded-[var(--radius-sm)] border p-1 transition',
                      selectedAvatarUrl === avatar.url
                        ? 'border-hh-purple ring-2 ring-hh-purple/40'
                        : 'border-hh-border hover:border-hh-purple/50',
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={avatar.url}
                      alt={avatar.label}
                      className="aspect-square w-full rounded-[8px] object-cover"
                    />
                  </button>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-purple/40 bg-hh-purple/10 py-2 text-xs font-medium text-hh-purple transition hover:bg-hh-purple/20">
                <Upload className="h-3.5 w-3.5" />
                <span>{isUploadingAvatar ? 'در حال بارگذاری تصویر...' : 'بارگذاری تصویر شخصی (PNG/JPG/WebP)'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleAvatarFileChange(e.target.files?.[0])}
                />
              </label>
            </div>

            <Input
              label="نام نمایشی"
              placeholder="آرش محمدی"
              error={identityForm.formState.errors.displayName?.message}
              {...identityForm.register('displayName')}
            />

            <Input
              label="نام کاربری"
              placeholder="arash_pro"
              dir="ltr"
              className="text-end"
              hint="۳ تا ۵۰ کاراکتر لاتین"
              error={identityForm.formState.errors.username?.message}
              {...identityForm.register('username')}
            />

            <div className="flex flex-col gap-1.5 text-start">
              <span className="text-xs font-medium text-hh-muted">تاریخ تولد شمسی</span>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="روز (۱۵)"
                  inputMode="numeric"
                  dir="ltr"
                  className="hh-tabular text-center"
                  error={identityForm.formState.errors.birthDay?.message}
                  {...identityForm.register('birthDay')}
                />
                <Input
                  placeholder="ماه (۰۶)"
                  inputMode="numeric"
                  dir="ltr"
                  className="hh-tabular text-center"
                  error={identityForm.formState.errors.birthMonth?.message}
                  {...identityForm.register('birthMonth')}
                />
                <Input
                  placeholder="سال (۱۳۸۰)"
                  inputMode="numeric"
                  dir="ltr"
                  className="hh-tabular text-center"
                  error={identityForm.formState.errors.birthYear?.message}
                  {...identityForm.register('birthYear')}
                />
              </div>
              <p className="text-xs text-hh-muted">
                برای بررسی سن و فعال‌سازی محافظت خانواده (به فرمت ISO میلادی به سرور ارسال می‌شود).
              </p>
            </div>

            <Input
              label="کد معرف – اختیاری"
              placeholder="کد دوستت را وارد کن"
              dir="ltr"
              className="text-end"
              hint="پاداش معرفی پس از اولین رزرو یا مسابقه واجد شرایط فعال می‌شود."
              error={identityForm.formState.errors.referralCode?.message}
              {...identityForm.register('referralCode')}
            />

            <Button type="submit" fullWidth size="lg">
              ادامه و انتخاب سبک بازی
            </Button>

            <p className="text-center text-xs text-hh-muted">
              زیر ۱۸ سال؟ اتصال والد در مرحله بعد انجام می‌شود.
            </p>
          </form>
        ) : null}

        {/* Step 2: Game Profiles & Gaming Accounts */}
        {step === 2 ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Select
                label="بازی اصلی مورد علاقه"
                placeholder={
                  isLoadingGames
                    ? 'در حال دریافت لیست بازی‌ها...'
                    : games.length === 0
                      ? 'بازی‌ای در کاتالوگ یافت نشد'
                      : 'انتخاب بازی از کاتالوگ'
                }
                disabled={isLoadingGames || games.length === 0}
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                options={games.map((g) => ({
                  value: g.id,
                  label: g.titleFa || g.title,
                }))}
              />
              {isGamesError ? (
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3 py-2 text-xs text-hh-red">
                  <span>دریافت لیست بازی‌ها با خطا مواجه شد.</span>
                  <button
                    type="button"
                    onClick={refetchGames}
                    className="font-bold underline"
                  >
                    تلاش مجدد
                  </button>
                </div>
              ) : !isLoadingGames && games.length === 0 ? (
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-gold/40 bg-hh-gold/10 px-3 py-2 text-xs text-hh-gold">
                  <span>هنوز بازی فعالی از سرور دریافت نشد.</span>
                  <button
                    type="button"
                    onClick={refetchGames}
                    className="font-bold underline"
                  >
                    بارگذاری مجدد
                  </button>
                </div>
              ) : null}
            </div>

            <Select
              label="سطح مهارت"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value as SkillLevelEnum)}
              options={SKILL_OPTIONS}
            />

            <Input
              label="شناسه درون‌بازی (In-Game ID)"
              placeholder="مثلاً Arash#IR99"
              dir="ltr"
              className="text-end"
              value={inGameIdentifier}
              onChange={(e) => setInGameIdentifier(e.target.value)}
              error={step2FieldErrors.inGameIdentifier}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="پلتفرم بازی"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as GamingPlatformEnum)}
                options={PLATFORM_OPTIONS}
                error={step2FieldErrors.platform}
              />
              <Input
                label="نام کاربری پلتفرم"
                placeholder="PSN / Steam ID"
                dir="ltr"
                className="text-end"
                value={platformUsername}
                onChange={(e) => setPlatformUsername(e.target.value)}
                error={step2FieldErrors.platformUsername}
              />
            </div>

            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStep(1)}
                className="flex-1"
              >
                مرحله قبل
              </Button>
              <Button
                type="button"
                isLoading={isSavingStep2}
                onClick={handleStep2Submit}
                className="flex-[2]"
              >
                ذخیره و ادامه
              </Button>
            </div>

            <button
              type="button"
              onClick={handleSkipToStep3}
              className="text-xs text-hh-muted hover:text-hh-text"
            >
              فعلاً رد شو و بعداً در پروفایل تنظیم کن
            </button>
          </div>
        ) : null}

        {/* Step 3: Age Control & Finalize */}
        {step === 3 ? (
          <div className="flex flex-col gap-4">
            <Card variant="raised" className="flex items-center gap-3 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayAvatarUrl}
                alt="آواتار انتخاب‌شده"
                onError={handleAvatarError}
                className="h-14 w-14 rounded-full border-2 border-hh-purple object-cover"
              />
              <div className="flex flex-col gap-1 text-start">
                <span className="text-base font-bold text-hh-text">
                  {identityForm.getValues('displayName')}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="purple">@{identityForm.getValues('username')}</Badge>
                  {computedAge !== null ? (
                    <Badge variant="cyan" className="hh-tabular">
                      {toPersianDigits(computedAge)} ساله
                    </Badge>
                  ) : null}
                </div>
              </div>
            </Card>

            {isMandatoryGuardianAge ? (
              <Card className="border-hh-gold/50 bg-hh-gold/10 p-4 text-start">
                <div className="flex items-center gap-2 font-bold text-hh-gold">
                  <ShieldAlert className="h-4 w-4" />
                  <span>سرپرستی والد الزامی است (زیر ۱۲ سال)</span>
                </div>
                <p className="mt-1.5 text-xs leading-6 text-hh-muted">
                  بر اساس قوانین ایمنی خانواده هم‌حریف، برای رزرو سانس و شرکت در رقابت‌ها لازم است حساب شما به حساب والد یا سرپرست متصل شود.
                </p>
              </Card>
            ) : isMinorUnder18 ? (
              <Card className="border-hh-green/40 bg-hh-green/10 p-4 text-start">
                <p className="text-sm font-bold text-hh-green">محافظت اختیاری خانواده</p>
                <p className="mt-1 text-xs leading-6 text-hh-muted">
                  می‌توانید برای دریافت تأییدیه سالن‌های خانوادگی و تنظیم بودجه، حساب خود را به والد متصل کنید.
                </p>
              </Card>
            ) : (
              <Card className="border-hh-green/40 bg-hh-green/10 p-4 text-start">
                <p className="text-sm font-bold text-hh-green">هویت بازیکن آماده است!</p>
                <p className="mt-1 text-xs leading-6 text-hh-muted">
                  پاسپورت گیمینگ شما ایجاد شد و می‌توانید بلافاصله رزرو سانس، لابی دنگی یا رقابت را آغاز کنید.
                </p>
              </Card>
            )}

            <div className="flex flex-col gap-2.5">
              {isMinorUnder18 ? (
                <Button type="button" fullWidth size="lg" onClick={() => handleFinish(true)}>
                  اتصال به والد / هاب خانواده
                </Button>
              ) : null}
              <Button
                type="button"
                variant={isMinorUnder18 ? 'secondary' : 'primary'}
                fullWidth
                size="lg"
                onClick={() => handleFinish(false)}
              >
                ورود به خانه بازیکن
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </AuthShell>
  );
}

