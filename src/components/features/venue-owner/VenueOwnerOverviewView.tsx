'use client';

import { Building2, Clock, Gamepad2, Monitor, Plus, Trash2 } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useVenueOwnerOverviewPage } from '@/hooks/pages/venue/useVenueOwnerOverviewPage';
import { translateStatus } from '@/lib/labels';
import { formatCurrencyIrr, toPersianDigits } from '@/lib/utils';
import type { EquipmentTypeEnum, VenueCategoryEnum } from '@/types';

import { VENUE_CONSOLE_NAV } from './venue-nav';

const VENUE_CATEGORY_OPTIONS: Array<{ value: VenueCategoryEnum; label: string }> = [
  { value: 'GAMING_LOUNGE', label: 'گیم‌نت و سالن بازی' },
  { value: 'ESPORTS_ARENA', label: 'آرنا ورزش‌های الکترونیک' },
  { value: 'SPORTS_COMPLEX', label: 'مجموعه ورزشی (پدل/فوتسال)' },
  { value: 'BILLIARD_CLUB', label: 'باشگاه بیلیارد و اسنوکر' },
  { value: 'BOARD_GAME_CAFE', label: 'کافه بردگیم' },
  { value: 'RECREATION_CENTER', label: 'مرکز تفریحات هیبریدی' },
];

const EQUIPMENT_OPTIONS: EquipmentTypeEnum[] = [
  'PS5',
  'PC',
  'PS4',
  'XBOX_SERIES',
  'VR_HEADSET',
  'RACING_SIMULATOR',
  'BILLIARD_TABLE',
  'SNOOKER_TABLE',
  'PADEL_COURT',
  'FUTSAL_PITCH',
  'PING_PONG_TABLE',
  'FOOSBALL_TABLE',
  'BOARD_GAME_TABLE',
];

/**
 * V01–V02 — مدیریت شعب، تجهیزات و ساعت خوش مجموعه (Thin View)
 */
export function VenueOwnerOverviewView() {
  const {
    myVenues,
    effectiveVenueId,
    activeVenueSummary,
    switchVenue,
    resources,
    attachments,
    happyHour,
    games,
    provinces,
    selectedProvinceId,
    setSelectedProvinceId,
    cities,
    isLoading,
    isCreateVenueOpen,
    setIsCreateVenueOpen,
    venueName,
    setVenueName,
    venueCategory,
    setVenueCategory,
    venueCityId,
    setVenueCityId,
    venueAddress,
    setVenueAddress,
    venuePhone,
    setVenuePhone,
    createVenuePending,
    handleCreateVenue,
    resourceNumber,
    setResourceNumber,
    resourceName,
    setResourceName,
    equipmentType,
    setEquipmentType,
    hourlyRateToman,
    setHourlyRateToman,
    hourlyRateIrrPreview,
    totalUnits,
    setTotalUnits,
    maxCapacity,
    setMaxCapacity,
    createResourcePending,
    handleCreateResource,
    handleDeleteResource,
    handleToggleResourceStatus,
    gameResourceId,
    setGameResourceId,
    selectedGameId,
    setSelectedGameId,
    attachGamePending,
    handleAttachGame,
    handleRemoveResourceGame,
    editVenueName,
    setEditVenueName,
    editVenueDescription,
    setEditVenueDescription,
    editVenueOpening,
    setEditVenueOpening,
    editVenueClosing,
    setEditVenueClosing,
    updateVenuePending,
    handleUpdateVenue,
    isUploadingPhoto,
    handleUploadVenuePhoto,
    handleSetPrimaryPhoto,
    handleDeletePhoto,
    hhEnabled,
    setHhEnabled,
    hhStartTime,
    setHhStartTime,
    hhEndTime,
    setHhEndTime,
    hhDiscountPercent,
    setHhDiscountPercent,
    happyHourPending,
    handleSaveHappyHour,
  } = useVenueOwnerOverviewPage();

  return (
    <ConsoleShell
      consoleTitle="پنل مالک مجموعه"
      roleHeaderLabel="مالک مجموعه"
      pageTitle="مدیریت شعب، تجهیزات و ساعت خوش"
      pageSubtitle="ایجاد شعبه، تعریف ایستگاه‌های بازی و زمین‌ها، اتصال بازی‌ها و تخفیف ساعت خوش"
      navItems={VENUE_CONSOLE_NAV}
      kpiStrip={
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="تعداد شعب تحت مالکیت"
            value={toPersianDigits(myVenues.length)}
            tone="purple"
            icon={<Building2 className="h-4 w-4 text-hh-purple" />}
          />
          <KpiCard
            label="تجهیزات شعبه فعال"
            value={toPersianDigits(resources.length)}
            tone="cyan"
            icon={<Monitor className="h-4 w-4 text-hh-cyan" />}
          />
          <KpiCard
            label="وضعیت ساعت خوش"
            value={happyHour?.isEnabled ? `${toPersianDigits(happyHour.discountPercentage ?? 0)}٪ تخفیف` : 'غیرفعال'}
            tone="gold"
            icon={<Clock className="h-4 w-4 text-hh-gold" />}
          />
          <KpiCard
            label="نشان خانواده شعبه"
            value={activeVenueSummary?.isFamilyApproved ? 'تاییدشده' : 'در انتظار ممیزی'}
            tone={activeVenueSummary?.isFamilyApproved ? 'green' : 'pink'}
          />
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Branch Switcher + Create New Branch Button */}
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-hh-muted">انتخاب شعبه فعال:</span>
            {myVenues.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => switchVenue(v.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${v.id === effectiveVenueId
                    ? 'border-hh-purple bg-hh-purple/20 text-hh-text'
                    : 'border-hh-border bg-hh-bg/60 text-hh-muted hover:text-hh-text'
                  }`}
              >
                {v.name} ({translateStatus(v.status)})
              </button>
            ))}
          </div>
          <Button
            size="sm"
            onClick={() => setIsCreateVenueOpen((o) => !o)}
            startIcon={<Plus className="h-4 w-4" />}
          >
            ثبت شعبه جدید
          </Button>
        </Card>

        {isCreateVenueOpen ? (
          <Card className="flex flex-col gap-4 border-hh-purple/50 p-5">
            <h2 className="text-base font-extrabold text-hh-text">ثبت مجموعه / شعبه جدید</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="نام شعبه"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="مثلاً گیم‌لند ونک"
              />
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">دسته‌بندی مجموعه</label>
                <select
                  value={venueCategory}
                  onChange={(e) => setVenueCategory(e.target.value as VenueCategoryEnum)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  {VENUE_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">استان</label>
                <select
                  value={selectedProvinceId}
                  onChange={(e) => {
                    setSelectedProvinceId(e.target.value);
                    setVenueCityId('');
                  }}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="">انتخاب استان...</option>
                  {provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-hh-muted">شهر</label>
                <select
                  value={venueCityId}
                  onChange={(e) => setVenueCityId(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="">انتخاب شهر...</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="شماره تماس مجموعه"
                value={venuePhone}
                onChange={(e) => setVenuePhone(e.target.value)}
                placeholder="۰۲۱۸۸..."
              />
              <Input
                label="نشانی کامل"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                placeholder="خیابان، پلاک..."
              />
            </div>
            <div className="flex gap-2">
              <Button isLoading={createVenuePending} onClick={() => void handleCreateVenue()}>
                ثبت شعبه و ارسال برای تایید ادمین
              </Button>
              <Button variant="ghost" onClick={() => setIsCreateVenueOpen(false)}>
                انصراف
              </Button>
            </div>
          </Card>
        ) : null}

        {!effectiveVenueId ? (
          <EmptyState
            title="هنوز شعبه‌ای ثبت نکرده‌اید"
            description="برای شروع، دکمه «ثبت شعبه جدید» را بزنید تا مجموعه شما ایجاد شود."
          />
        ) : isLoading ? (
          <CardListSkeleton />
        ) : (
          <>
            {/* Resources Management (V02) */}
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
                <h2 className="text-base font-extrabold text-hh-text">افزودن ایستگاه / زمین جدید</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="کد ایستگاه"
                    value={resourceNumber}
                    onChange={(e) => setResourceNumber(e.target.value)}
                    placeholder="PS5-01"
                  />
                  <Input
                    label="نام نمایشی"
                    value={resourceName}
                    onChange={(e) => setResourceName(e.target.value)}
                    placeholder="پلی‌استیشن ۵ اتاق VIP"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-hh-muted">نوع تجهیز / ورزش</label>
                  <select
                    value={equipmentType}
                    onChange={(e) => setEquipmentType(e.target.value as EquipmentTypeEnum)}
                    className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                  >
                    {EQUIPMENT_OPTIONS.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Input
                    label="تعرفه ساعتی پایه (تومان)"
                    type="number"
                    value={hourlyRateToman}
                    onChange={(e) => setHourlyRateToman(e.target.value)}
                  />
                  <p className="hh-tabular mt-1 text-[11px] text-hh-cyan">
                    مقدار ارسالی به API: {formatCurrencyIrr(hourlyRateIrrPreview, { unit: 'IRR' })}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="تعداد واحد"
                    type="number"
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(e.target.value)}
                  />
                  <Input
                    label="حداکثر نفرات"
                    type="number"
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                  />
                </div>
                <Button isLoading={createResourcePending} onClick={() => void handleCreateResource()}>
                  ذخیره ایستگاه
                </Button>
              </Card>

              <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
                <h2 className="text-base font-extrabold text-hh-text">فهرست تجهیزات شعبه</h2>
                {resources.length === 0 ? (
                  <EmptyState title="تجهیزی تعریف نشده" />
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {resources.map((res) => (
                      <div
                        key={res.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-hh-text">
                              {res.name} (#{res.resourceNumber})
                            </span>
                            <Badge variant={res.status === 'ACTIVE' ? 'green' : 'gold'}>
                              {translateStatus(res.status)}
                            </Badge>
                          </div>
                          <p className="hh-tabular mt-1 text-hh-muted">
                            {res.equipmentType} •{' '}
                            {formatCurrencyIrr(res.baseHourlyRateIrr)} (
                            {formatCurrencyIrr(res.baseHourlyRateIrr, { unit: 'IRR' })}) •{' '}
                            {toPersianDigits(res.games.length)} بازی متصل
                          </p>
                          {res.games.length > 0 ? (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {res.games.map((g) => (
                                <button
                                  key={g.id}
                                  type="button"
                                  onClick={() => handleRemoveResourceGame(res.id, g.gameId)}
                                  className="rounded-full border border-hh-border bg-hh-surface px-2 py-0.5 text-[10px] text-hh-cyan hover:border-hh-red hover:text-hh-red"
                                  title="حذف بازی از ایستگاه"
                                >
                                  {g.gameTitleFa || g.gameTitle} ✕
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              handleToggleResourceStatus(
                                res.id,
                                res.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE',
                              )
                            }
                          >
                            {res.status === 'ACTIVE' ? 'تعمیرات' : 'فعال'}
                          </Button>
                          <button
                            type="button"
                            aria-label="حذف ایستگاه"
                            onClick={() => handleDeleteResource(res.id)}
                            className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Game Mapping & Happy Hour Config */}
            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Gamepad2 className="h-4 w-4 text-hh-purple" />
                  اتصال بازی به ایستگاه
                </h2>
                <select
                  value={gameResourceId}
                  onChange={(e) => setGameResourceId(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="">انتخاب ایستگاه...</option>
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (#{r.resourceNumber})
                    </option>
                  ))}
                </select>
                <select
                  value={selectedGameId}
                  onChange={(e) => setSelectedGameId(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
                >
                  <option value="">انتخاب بازی از کاتالوگ...</option>
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.titleFa || g.title}
                    </option>
                  ))}
                </select>
                <Button isLoading={attachGamePending} onClick={() => void handleAttachGame()}>
                  افزودن بازی به ایستگاه
                </Button>
              </Card>

              <Card className="flex flex-col gap-3 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Clock className="h-4 w-4 text-hh-gold" />
                  تنظیمات ساعت خوش (Happy Hour)
                </h2>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-hh-text">
                  <input
                    type="checkbox"
                    checked={hhEnabled}
                    onChange={(e) => setHhEnabled(e.target.checked)}
                    className="h-4 w-4 accent-hh-gold"
                  />
                  فعال‌سازی تخفیف سانس‌های کم‌تردد (ضریب ۲ برابری امتیاز وفاداری)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="از ساعت"
                    type="time"
                    value={hhStartTime}
                    onChange={(e) => setHhStartTime(e.target.value)}
                  />
                  <Input
                    label="تا ساعت"
                    type="time"
                    value={hhEndTime}
                    onChange={(e) => setHhEndTime(e.target.value)}
                  />
                  <Input
                    label="درصد تخفیف"
                    type="number"
                    value={hhDiscountPercent}
                    onChange={(e) => setHhDiscountPercent(e.target.value)}
                  />
                </div>
                <Button isLoading={happyHourPending} onClick={() => void handleSaveHappyHour()}>
                  ذخیره ساعت خوش
                </Button>
              </Card>
            </div>

            {/* Edit Active Venue Info & Gallery Manager (V01) */}
            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-base font-bold text-hh-text">ویرایش اطلاعات شعبه فعال</h2>
                <Input
                  label="نام جدید مجموعه (اختیاری)"
                  value={editVenueName}
                  onChange={(e) => setEditVenueName(e.target.value)}
                  placeholder={activeVenueSummary?.name || 'نام مجموعه'}
                />
                <Input
                  label="توضیحات معرفی مجموعه"
                  value={editVenueDescription}
                  onChange={(e) => setEditVenueDescription(e.target.value)}
                  placeholder="امکانات، رویدادها و تجهیزات سالن..."
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="ساعت شروع کار"
                    type="time"
                    value={editVenueOpening}
                    onChange={(e) => setEditVenueOpening(e.target.value)}
                  />
                  <Input
                    label="ساعت پایان کار"
                    type="time"
                    value={editVenueClosing}
                    onChange={(e) => setEditVenueClosing(e.target.value)}
                  />
                </div>
                <Button isLoading={updateVenuePending} onClick={handleUpdateVenue}>
                  ذخیره ویرایش شعبه
                </Button>
              </Card>

              <Card className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-hh-text">گالری تصاویر شعبه</h2>
                  <label className="cursor-pointer rounded-[var(--radius-sm)] border border-hh-purple bg-hh-purple/15 px-3 py-1.5 text-xs font-bold text-hh-text">
                    {isUploadingPhoto ? 'در حال آپلود...' : '+ افزودن تصویر'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploadingPhoto}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadVenuePhoto(f);
                      }}
                    />
                  </label>
                </div>
                {attachments.length === 0 ? (
                  <p className="text-xs text-hh-muted">هنوز تصویری در گالری شعبه بارگذاری نشده است.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/50 p-2 text-xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.url}
                          alt={att.originalFileName}
                          className="h-24 w-full rounded-lg object-cover"
                        />
                        <div className="flex items-center justify-between gap-1">
                          {att.isPrimary ? (
                            <Badge variant="green">کاور اصلی</Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryPhoto(att.id)}
                              className="text-[11px] text-hh-cyan underline"
                            >
                              انتخاب به عنوان کاور
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(att.id)}
                            className="text-[11px] text-hh-red underline"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </ConsoleShell>
  );
}

