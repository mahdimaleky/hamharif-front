'use client';

import {
  Activity,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
  X,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { KpiCard } from '@/components/shared/KpiCard';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useAdminOverviewPage } from '@/hooks/pages/admin/useAdminOverviewPage';
import {
  translateRegistrationType,
  translateStatus,
  translateStoreCategory,
  translateVenueCategory,
} from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type {
  RegistrationRequestStatusEnum,
  RegistrationTypeEnum,
  VenueCategoryEnum,
} from '@/types';

import { ADMIN_CONSOLE_NAV } from './admin-nav';

const VENUE_CATEGORY_OPTIONS: Array<{ value: VenueCategoryEnum; label: string }> = [
  { value: 'GAMING_LOUNGE', label: 'گیم‌نت و سالن بازی' },
  { value: 'ESPORTS_ARENA', label: 'آرنا ورزش‌های الکترونیک' },
  { value: 'SPORTS_COMPLEX', label: 'مجموعه ورزشی (پدل/فوتسال)' },
  { value: 'BILLIARD_CLUB', label: 'باشگاه بیلیارد و اسنوکر' },
  { value: 'BOARD_GAME_CAFE', label: 'کافه بردگیم' },
  { value: 'RECREATION_CENTER', label: 'مرکز تفریحات هیبریدی' },
];

/**
 * A01–A02 — نمای عملیات پلتفرم، تعریف مجموعه و تایید درخواست‌ها (Thin View)
 */
export function AdminOverviewView() {
  const {
    activeTab,
    setActiveTab,
    activeNavHref,
    registrations,
    registrationTypeFilter,
    setRegistrationTypeFilter,
    registrationStatusFilter,
    setRegistrationStatusFilter,
    registrationProvinceId,
    setRegistrationProvinceId,
    registrationCityId,
    setRegistrationCityId,
    filterCities,
    registrationSearch,
    setRegistrationSearch,
    registrationSort,
    setRegistrationSort,
    selectedRegistrationId,
    setSelectedRegistrationId,
    selectedRegistrationDetail,
    isDetailLoading,
    venues,
    adminBookings,
    venueSearch,
    setVenueSearch,
    pendingRegistrationsCount,
    pendingKycCount,
    openDisputesCount,
    pendingSettlementsCount,
    isLoading,
    hasLoadError,
    loadErrorMessage,
    refetchAll,
    isCreateVenueOpen,
    setIsCreateVenueOpen,
    provinces,
    cities,
    districts,
    newVenueProvinceId,
    setNewVenueProvinceId,
    newVenueCityId,
    setNewVenueCityId,
    newVenueDistrictId,
    setNewVenueDistrictId,
    newVenueName,
    setNewVenueName,
    newVenueCategory,
    setNewVenueCategory,
    newVenuePhone,
    setNewVenuePhone,
    newVenueAddress,
    setNewVenueAddress,
    newVenueSlotMinutes,
    setNewVenueSlotMinutes,
    newVenueOpenTime,
    setNewVenueOpenTime,
    newVenueCloseTime,
    setNewVenueCloseTime,
    newVenueDescription,
    setNewVenueDescription,
    newVenueAutoApprove,
    setNewVenueAutoApprove,
    newVenueFamilyApproved,
    setNewVenueFamilyApproved,
    handleCreateVenue,
    contractVenueId,
    setContractVenueId,
    contractSheba,
    setContractSheba,
    contractOwnerName,
    setContractOwnerName,
    contractBankName,
    setContractBankName,
    contractCommissionRate,
    setContractCommissionRate,
    handleCreateContract,
    rejectingRegId,
    setRejectingRegId,
    rejectReason,
    setRejectReason,
    actionPending,
    handleApproveRegistration,
    handleRejectRegistration,
    handleApproveVenue,
    handleSuspendVenue,
    handleToggleFamilyCert,
    handleForceCancelBooking,
    handleRunMaintenanceJob,
  } = useAdminOverviewPage();

  return (
    <ConsoleShell
      consoleTitle="کنسول مدیریت پلتفرم"
      roleHeaderLabel="مدیر کل"
      pageTitle={activeTab === 'venues' ? 'همکاران، مجموعه‌ها و فروشگاه‌ها' : 'نمای عملیات پلتفرم'}
      pageSubtitle="رصد صف‌های حیاتی، تعریف مستقیم مجموعه، تایید درخواست‌های مجموعه و فروشگاه و مدیریت نشان خانواده"
      navItems={ADMIN_CONSOLE_NAV}
      activeNavHref={activeNavHref}
      requiredRole="ADMIN"
      kpiStrip={
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="درخواست‌های در انتظار تایید"
            value={toPersianDigits(pendingRegistrationsCount)}
            tone="purple"
            icon={<Building2 className="h-4 w-4 text-hh-purple" />}
          />
          <KpiCard
            label="صف امحای امن مدارک والدین"
            value={toPersianDigits(pendingKycCount)}
            tone="green"
            icon={<Activity className="h-4 w-4 text-hh-green" />}
          />
          <KpiCard
            label="اختلافات باز مسابقات"
            value={toPersianDigits(openDisputesCount)}
            tone="red"
            icon={<ShieldAlert className="h-4 w-4 text-hh-red" />}
          />
          <KpiCard
            label="درخواست‌های تسویه معلق"
            value={toPersianDigits(pendingSettlementsCount)}
            tone="gold"
          />
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Top Bar Actions: Tabs + Create Venue + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hh-border pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === 'overview'
                ? 'bg-hh-raised text-hh-purple'
                : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              نمای عملیات و رزروها
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('venues')}
              className={`rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${activeTab === 'venues'
                ? 'bg-hh-raised text-hh-purple'
                : 'text-hh-muted hover:text-hh-text'
                }`}
            >
              تأیید درخواست‌ها و مدیریت مجموعه‌ها
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              startIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={refetchAll}
            >
              بروزرسانی
            </Button>
            <Button
              size="sm"
              startIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setActiveTab('venues');
                setIsCreateVenueOpen((o) => !o);
              }}
            >
              تعریف مجموعه جدید
            </Button>
          </div>
        </div>

        {/* Query Error Notice */}
        {hasLoadError ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 border-hh-red/40 bg-hh-red/10 p-4 text-xs text-hh-red">
            <span>خطا در دریافت اطلاعات از سرور: {loadErrorMessage}</span>
            <Button size="sm" variant="danger" onClick={refetchAll}>
              تلاش مجدد
            </Button>
          </Card>
        ) : null}

        {/* Direct Admin Create Venue Drawer */}
        {isCreateVenueOpen ? (
          <Card className="flex flex-col gap-4 border-hh-purple/50 p-5 text-start">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-hh-text">
                تعریف و ثبت مستقیم مجموعه جدید
              </h2>
              <Badge variant="purple">ثبت مستقیم ادمین</Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label="نام مجموعه"
                placeholder="مثلاً نکسوس گیم‌لانژ"
                value={newVenueName}
                onChange={(e) => setNewVenueName(e.target.value)}
              />
              <Select
                label="دسته‌بندی"
                value={newVenueCategory}
                onChange={(e) => setNewVenueCategory(e.target.value as VenueCategoryEnum)}
                options={VENUE_CATEGORY_OPTIONS}
              />
              <Input
                label="شماره تماس"
                placeholder="۰۲۱۸۸۰۰۰۰۰۰ یا ۰۹۱۲..."
                value={newVenuePhone}
                onChange={(e) => setNewVenuePhone(e.target.value)}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                label="استان"
                placeholder="انتخاب استان"
                value={newVenueProvinceId}
                onChange={(e) => setNewVenueProvinceId(e.target.value)}
                options={provinces.map((p) => ({ value: p.id, label: p.name }))}
              />
              <Select
                label="شهر"
                placeholder={newVenueProvinceId ? 'انتخاب شهر' : 'ابتدا استان را انتخاب کنید'}
                disabled={!newVenueProvinceId}
                value={newVenueCityId}
                onChange={(e) => setNewVenueCityId(e.target.value)}
                options={cities.map((c) => ({ value: c.id, label: c.name }))}
              />
              <Select
                label="محله (اختیاری)"
                placeholder={newVenueCityId ? 'انتخاب محله' : 'ابتدا شهر را انتخاب کنید'}
                disabled={!newVenueCityId || districts.length === 0}
                value={newVenueDistrictId}
                onChange={(e) => setNewVenueDistrictId(e.target.value)}
                options={districts.map((d) => ({ value: d.id, label: d.name }))}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="مدت هر سانس (دقیقه)"
                type="number"
                value={newVenueSlotMinutes}
                onChange={(e) => setNewVenueSlotMinutes(e.target.value)}
              />
              <Input
                label="ساعت شروع کار"
                type="time"
                value={newVenueOpenTime}
                onChange={(e) => setNewVenueOpenTime(e.target.value)}
              />
              <Input
                label="ساعت پایان کار"
                type="time"
                value={newVenueCloseTime}
                onChange={(e) => setNewVenueCloseTime(e.target.value)}
              />
            </div>

            <Input
              label="نشانی کامل مجموعه"
              placeholder="خیابان، پلاک، طبقه..."
              value={newVenueAddress}
              onChange={(e) => setNewVenueAddress(e.target.value)}
            />
            <Input
              label="توضیحات (اختیاری)"
              placeholder="تجهیزات، قوانین سالن و امکانات..."
              value={newVenueDescription}
              onChange={(e) => setNewVenueDescription(e.target.value)}
            />

            <div className="flex flex-wrap gap-5 text-xs text-hh-text">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={newVenueAutoApprove}
                  onChange={(e) => setNewVenueAutoApprove(e.target.checked)}
                />
                <span>فعال‌سازی فوری مجموعه پس از ثبت</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={newVenueFamilyApproved}
                  onChange={(e) => setNewVenueFamilyApproved(e.target.checked)}
                />
                <span>اعطای نشان تاییدیه خانواده</span>
              </label>
            </div>

            <div className="flex gap-2">
              <Button isLoading={actionPending} onClick={handleCreateVenue}>
                ذخیره و ایجاد مجموعه
              </Button>
              <Button variant="ghost" onClick={() => setIsCreateVenueOpen(false)}>
                انصراف
              </Button>
            </div>
          </Card>
        ) : null}

        {isLoading ? (
          <CardListSkeleton count={3} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Unified Partner Registrations Queue (VENUE & STORE) */}
            <Card className="flex flex-col gap-4 p-5 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-hh-text">
                  صف درخواست‌های همکاران (مجموعه و فروشگاه)
                </h2>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { value: 'ALL', label: 'همه انواع' },
                      { value: 'VENUE', label: 'مجموعه' },
                      { value: 'STORE', label: 'فروشگاه' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setRegistrationTypeFilter(item.value as RegistrationTypeEnum | 'ALL')
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${registrationTypeFilter === item.value
                        ? 'bg-hh-cyan text-slate-950'
                        : 'bg-hh-bg/70 text-hh-muted hover:text-hh-text'
                        }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Filter + Search + Sort + Optional City Filter */}
              <div className="flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-hh-border/70 bg-hh-bg/40 p-3">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { value: 'ALL', label: 'همه وضعیت‌ها' },
                      { value: 'PENDING', label: 'در انتظار' },
                      { value: 'APPROVED', label: 'تاییدشده' },
                      { value: 'REJECTED', label: 'ردشده' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setRegistrationStatusFilter(
                          item.value as RegistrationRequestStatusEnum | 'ALL',
                        )
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${registrationStatusFilter === item.value
                        ? 'bg-hh-purple text-white'
                        : 'bg-hh-bg/70 text-hh-muted hover:text-hh-text'
                        }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={registrationSearch}
                    onChange={(e) => setRegistrationSearch(e.target.value)}
                    placeholder="جستجوی نام کسب‌وکار یا متقاضی..."
                    startSlot={<Search className="h-3.5 w-3.5" />}
                  />
                  <Select
                    aria-label="مرتب‌سازی درخواست‌ها"
                    value={registrationSort}
                    onChange={(e) => setRegistrationSort(e.target.value)}
                    options={[
                      { value: 'createdAt,desc', label: 'جدیدترین ثبت' },
                      { value: 'createdAt,asc', label: 'قدیمی‌ترین ثبت' },
                      { value: 'businessName,asc', label: 'نام کسب‌وکار (الف-ی)' },
                      { value: 'applicantName,asc', label: 'نام متقاضی' },
                      { value: 'requestType,asc', label: 'نوع (مجموعه / فروشگاه)' },
                      { value: 'status,asc', label: 'وضعیت بررسی' },
                    ]}
                  />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <Select
                    aria-label="فیلتر استان درخواست"
                    value={registrationProvinceId}
                    onChange={(e) => setRegistrationProvinceId(e.target.value)}
                    placeholder="همه استان‌ها"
                    options={provinces.map((p) => ({ value: p.id, label: p.name }))}
                  />
                  <Select
                    aria-label="فیلتر شهر درخواست"
                    value={registrationCityId}
                    onChange={(e) => setRegistrationCityId(e.target.value)}
                    placeholder="همه شهرها"
                    options={filterCities.map((c) => ({ value: c.id, label: c.name }))}
                  />
                </div>
              </div>

              {registrations.length === 0 ? (
                <EmptyState
                  title="درخواست همکاری یافت نشد"
                  description="درخواست‌های ثبت مجموعه یا فروشگاه از صفحه لندینگ اینجا نمایش داده می‌شوند."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {registrations.map((reg) => {
                    const isStore = reg.requestType === 'STORE';
                    return (
                      <div
                        key={reg.id}
                        className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isStore ? (
                              <Store className="h-3.5 w-3.5 text-hh-pink" />
                            ) : (
                              <Building2 className="h-3.5 w-3.5 text-hh-cyan" />
                            )}
                            <span className="font-bold text-hh-text">{reg.businessName}</span>
                            <Badge variant={isStore ? 'pink' : 'cyan'}>
                              {translateRegistrationType(reg.requestType)}
                            </Badge>
                          </div>
                          <Badge
                            variant={
                              reg.status === 'APPROVED'
                                ? 'green'
                                : reg.status === 'REJECTED'
                                  ? 'red'
                                  : 'gold'
                            }
                          >
                            {translateStatus(reg.status)}
                          </Badge>
                        </div>

                        <p className="text-hh-muted">
                          متقاضی: {reg.applicantName} (
                          <span className="hh-tabular">{toPersianDigits(reg.applicantMobile)}</span>
                          ) • {reg.cityName || reg.address}
                        </p>

                        <p className="text-[11px] text-hh-muted">
                          دسته‌بندی:{' '}
                          <span className="text-hh-text">
                            {isStore
                              ? translateStoreCategory(reg.storeCategory)
                              : translateVenueCategory(reg.venueCategory)}
                          </span>
                          {' • '}
                          <span className="hh-tabular">{formatJalaliDateTime(reg.createdAt)}</span>
                        </p>

                        {reg.status === 'APPROVED' && (reg.createdVenueId || reg.createdStoreId) ? (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-green/30 bg-hh-green/10 px-2.5 py-1.5">
                            <span className="text-[11px] font-bold text-hh-green">
                              {reg.createdStoreId
                                ? 'فروشگاه با موفقیت ایجاد شد'
                                : 'مجموعه با موفقیت ایجاد شد'}
                            </span>
                            <Link
                              href={
                                reg.createdStoreId
                                  ? `${ROUTES.ADMIN_HOME}/moderation?tab=claims_stores`
                                  : `${ROUTES.ADMIN_HOME}?tab=venues`
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-hh-cyan hover:underline"
                            >
                              {reg.createdStoreId ? 'مشاهده مدیریت فروشگاه‌ها' : 'مدیریت مجموعه‌ها'}
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </div>
                        ) : null}

                        {rejectingRegId === reg.id ? (
                          <div className="flex flex-col gap-2 pt-1">
                            <Input
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="دلیل رد درخواست..."
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="danger"
                                isLoading={actionPending}
                                onClick={() => void handleRejectRegistration()}
                              >
                                تایید رد
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setRejectingRegId(null)}
                              >
                                انصراف
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setSelectedRegistrationId(reg.id)}
                              startIcon={<Eye className="h-3.5 w-3.5" />}
                            >
                              جزئیات درخواست
                            </Button>
                            {reg.status === 'PENDING' ? (
                              <>
                                <Button
                                  size="sm"
                                  isLoading={actionPending}
                                  onClick={() => handleApproveRegistration(reg.id)}
                                  startIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                                >
                                  {isStore ? 'تایید و ایجاد فروشگاه' : 'تایید و ایجاد سالن'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => setRejectingRegId(reg.id)}
                                  startIcon={<XCircle className="h-3.5 w-3.5" />}
                                >
                                  رد
                                </Button>
                              </>
                            ) : null}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Active Venues Governance & Family Certification */}
            <Card className="flex flex-col gap-4 p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-hh-text">
                  مدیریت مجموعه‌ها، نشان خانواده و قرارداد
                </h2>
                <div className="w-60">
                  <Input
                    value={venueSearch}
                    onChange={(e) => setVenueSearch(e.target.value)}
                    placeholder="جستجوی نام مجموعه..."
                    startSlot={<Search className="h-4 w-4" />}
                  />
                </div>
              </div>

              {venues.length === 0 ? (
                <EmptyState
                  title="مجموعه‌ای یافت نشد"
                  description="می‌توانید از دکمه «تعریف مجموعه جدید» مجموعه اضافه کنید یا عبارت جستجو را تغییر دهید."
                />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {venues.map((venue) => (
                    <div
                      key={venue.id}
                      className="flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={ROUTES.VENUE_DETAIL(venue.id)}
                              className="font-bold text-hh-text hover:text-hh-cyan"
                            >
                              {venue.name}
                            </Link>
                            <Badge variant={venue.status === 'ACTIVE' ? 'green' : 'gold'}>
                              {translateStatus(venue.status)}
                            </Badge>
                            {venue.isFamilyApproved ? (
                              <Badge variant="cyan">تاییدیه خانواده</Badge>
                            ) : null}
                          </div>
                          <p className="mt-1 text-hh-muted">
                            {venue.cityName} • اسلاگ: {venue.slug}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {venue.status !== 'ACTIVE' ? (
                            <Button
                              size="sm"
                              isLoading={actionPending}
                              onClick={() => handleApproveVenue(venue.id)}
                            >
                              فعال‌سازی
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={actionPending}
                              onClick={() => handleSuspendVenue(venue.id)}
                            >
                              تعلیق
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={actionPending}
                            onClick={() =>
                              handleToggleFamilyCert(venue.id, !venue.isFamilyApproved)
                            }
                          >
                            {venue.isFamilyApproved ? 'لغو نشان خانواده' : 'اعطای نشان خانواده'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            startIcon={<FileText className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setContractVenueId(contractVenueId === venue.id ? null : venue.id)
                            }
                          >
                            قرارداد
                          </Button>
                        </div>
                      </div>

                      {contractVenueId === venue.id ? (
                        <div className="mt-1 grid gap-2 rounded-[var(--radius-sm)] border border-hh-purple/40 bg-hh-surface p-3 sm:grid-cols-2">
                          <Input
                            label="شماره شبا (IR...)"
                            placeholder="IR060170000000..."
                            dir="ltr"
                            className="text-end"
                            value={contractSheba}
                            onChange={(e) => setContractSheba(e.target.value)}
                          />
                          <Input
                            label="نام صاحب حساب"
                            value={contractOwnerName}
                            onChange={(e) => setContractOwnerName(e.target.value)}
                          />
                          <Input
                            label="نام بانک"
                            value={contractBankName}
                            onChange={(e) => setContractBankName(e.target.value)}
                          />
                          <Input
                            label="نرخ کارمزد پلتفرم (٪)"
                            type="number"
                            value={contractCommissionRate}
                            onChange={(e) => setContractCommissionRate(e.target.value)}
                          />
                          <div className="flex gap-2 sm:col-span-2">
                            <Button size="sm" isLoading={actionPending} onClick={handleCreateContract}>
                              ثبت قرارداد تجاری
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setContractVenueId(null)}
                            >
                              بستن
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Platform Bookings Force-Cancel & Maintenance Jobs (shown in Overview tab) */}
        {activeTab === 'overview' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
              <h2 className="text-base font-extrabold text-hh-text">رزروهای اخیر پلتفرم و لغو اضطراری</h2>
              {adminBookings.length === 0 ? (
                <p className="text-xs text-hh-muted">رزروی ثبت نشده است.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {adminBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                    >
                      <div>
                        <span className="hh-tabular font-bold text-hh-cyan">{b.bookingNumber}</span> —{' '}
                        <span>{b.venueName}</span>
                        <p className="text-hh-muted">وضعیت: {translateStatus(b.status)}</p>
                      </div>
                      {b.status === 'CONFIRMED' || b.status === 'HELD' ? (
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={actionPending}
                          onClick={() => handleForceCancelBooking(b.id)}
                        >
                          لغو اضطراری
                        </Button>
                      ) : (
                        <Badge variant="neutral">{translateStatus(b.status)}</Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
              <h2 className="text-base font-extrabold text-hh-text">عملیات نگهداری و آزادسازی مالی</h2>
              <p className="text-xs leading-6 text-hh-muted">
                اجرای دستی پردازش‌های انقضای رزرو ۱۰ دقیقه‌ای، ثبت عدم حضور، تکمیل سانس و آزادسازی موجودی امانی دفترکل.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={actionPending}
                  onClick={() => handleRunMaintenanceJob('HOLD_EXPIRY')}
                >
                  آزادسازی هولدهای منقضی
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={actionPending}
                  onClick={() => handleRunMaintenanceJob('NO_SHOW')}
                >
                  پردازش عدم حضور
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={actionPending}
                  onClick={() => handleRunMaintenanceJob('SESSION_COMPLETE')}
                >
                  بستن سانس‌های پایان‌یافته
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={actionPending}
                  onClick={() => handleRunMaintenanceJob('RELEASE_HOLDING')}
                >
                  آزادسازی وجوه امانی سالن‌ها
                </Button>
              </div>
            </Card>
          </div>
        ) : null}

        {/* Partner Registration Details Modal */}
        {selectedRegistrationId ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <Card className="relative flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 overflow-y-auto border-hh-purple/50 p-6">
              <div className="flex items-center justify-between border-b border-hh-border pb-3">
                <h3 className="text-base font-extrabold text-hh-text">
                  جزئیات کامل درخواست همکاری
                </h3>
                <button
                  type="button"
                  aria-label="بستن جزئیات"
                  onClick={() => setSelectedRegistrationId(null)}
                  className="rounded-full p-1.5 text-hh-muted transition hover:bg-hh-raised hover:text-hh-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {isDetailLoading || !selectedRegistrationDetail ? (
                <CardListSkeleton count={2} />
              ) : (
                <div className="flex flex-col gap-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-hh-text">
                        {selectedRegistrationDetail.businessName}
                      </span>
                      <Badge
                        variant={selectedRegistrationDetail.requestType === 'STORE' ? 'pink' : 'cyan'}
                      >
                        {translateRegistrationType(selectedRegistrationDetail.requestType)}
                      </Badge>
                    </div>
                    <Badge
                      variant={
                        selectedRegistrationDetail.status === 'APPROVED'
                          ? 'green'
                          : selectedRegistrationDetail.status === 'REJECTED'
                            ? 'red'
                            : 'gold'
                      }
                    >
                      {translateStatus(selectedRegistrationDetail.status)}
                    </Badge>
                  </div>

                  <div className="grid gap-3 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-4 sm:grid-cols-2">
                    <div>
                      <span className="text-hh-muted">متقاضی: </span>
                      <span className="font-bold text-hh-text">
                        {selectedRegistrationDetail.applicantName}
                      </span>
                    </div>
                    <div>
                      <span className="text-hh-muted">موبایل متقاضی: </span>
                      <span className="hh-tabular font-bold text-hh-cyan">
                        {toPersianDigits(selectedRegistrationDetail.applicantMobile)}
                      </span>
                    </div>
                    <div>
                      <span className="text-hh-muted">شهر / محله: </span>
                      <span className="font-bold text-hh-text">
                        {selectedRegistrationDetail.cityName || '—'}
                        {selectedRegistrationDetail.districtName
                          ? ` • ${selectedRegistrationDetail.districtName}`
                          : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-hh-muted">شماره‌های تماس: </span>
                      <span className="hh-tabular font-bold text-hh-text">
                        {selectedRegistrationDetail.phoneNumbers
                          .map((p) => toPersianDigits(p))
                          .join(' ، ')}
                      </span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-hh-muted">نشانی دقیق: </span>
                      <span className="text-hh-text">{selectedRegistrationDetail.address}</span>
                    </div>
                    {selectedRegistrationDetail.description ? (
                      <div className="sm:col-span-2">
                        <span className="text-hh-muted">توضیحات: </span>
                        <span className="text-hh-text">{selectedRegistrationDetail.description}</span>
                      </div>
                    ) : null}
                  </div>

                  {/* Type-specific details */}
                  {selectedRegistrationDetail.requestType === 'VENUE' ? (
                    <div className="grid gap-3 rounded-[var(--radius-sm)] border border-hh-cyan/30 bg-hh-cyan/5 p-4 sm:grid-cols-2">
                      <div>
                        <span className="text-hh-muted">دسته‌بندی مجموعه: </span>
                        <span className="font-bold text-hh-cyan">
                          {translateVenueCategory(selectedRegistrationDetail.venueCategory)}
                        </span>
                      </div>
                      <div>
                        <span className="text-hh-muted">تعداد تقریبی منابع: </span>
                        <span className="hh-tabular font-bold text-hh-text">
                          {selectedRegistrationDetail.estimatedResourcesCount != null
                            ? `${toPersianDigits(selectedRegistrationDetail.estimatedResourcesCount)} واحد`
                            : 'ثبت نشده'}
                        </span>
                      </div>
                      {selectedRegistrationDetail.createdVenueId ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                          <span className="text-hh-green">
                            شناسه مجموعه ایجادشده:{' '}
                            <code className="hh-tabular">{selectedRegistrationDetail.createdVenueId}</code>
                          </span>
                          <Link
                            href={`${ROUTES.ADMIN_HOME}?tab=venues`}
                            onClick={() => setSelectedRegistrationId(null)}
                            className="inline-flex items-center gap-1 font-bold text-hh-cyan hover:underline"
                          >
                            مشاهده در لیست مجموعه‌ها
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="grid gap-3 rounded-[var(--radius-sm)] border border-hh-pink/30 bg-hh-pink/5 p-4 sm:grid-cols-2">
                      <div>
                        <span className="text-hh-muted">دسته‌بندی فروشگاه: </span>
                        <span className="font-bold text-hh-pink">
                          {translateStoreCategory(selectedRegistrationDetail.storeCategory)}
                        </span>
                      </div>
                      <div>
                        <span className="text-hh-muted">ایمیل فروشگاه: </span>
                        <span className="font-bold text-hh-text" dir="ltr">
                          {selectedRegistrationDetail.email || 'ثبت نشده'}
                        </span>
                      </div>
                      <div>
                        <span className="text-hh-muted">وب‌سایت: </span>
                        <span className="font-bold text-hh-text" dir="ltr">
                          {selectedRegistrationDetail.websiteUrl || 'ثبت نشده'}
                        </span>
                      </div>
                      <div>
                        <span className="text-hh-muted">مجموعه مرتبط (Linked Venue): </span>
                        <span className="hh-tabular font-bold text-hh-text">
                          {selectedRegistrationDetail.linkedVenueId || 'فروشگاه مستقل'}
                        </span>
                      </div>
                      {selectedRegistrationDetail.createdStoreId ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                          <span className="text-hh-green">
                            شناسه فروشگاه ایجادشده:{' '}
                            <code className="hh-tabular">{selectedRegistrationDetail.createdStoreId}</code>
                          </span>
                          <div className="flex gap-3">
                            <Link
                              href={`${ROUTES.ADMIN_HOME}/moderation?tab=claims_stores`}
                              onClick={() => setSelectedRegistrationId(null)}
                              className="inline-flex items-center gap-1 font-bold text-hh-cyan hover:underline"
                            >
                              مدیریت فروشگاه‌ها
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              href={ROUTES.SHOP}
                              onClick={() => setSelectedRegistrationId(null)}
                              className="inline-flex items-center gap-1 font-bold text-hh-pink hover:underline"
                            >
                              صفحه فروشگاه
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {selectedRegistrationDetail.rejectionReason ? (
                    <div className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 p-3 text-hh-red">
                      <strong>دلیل رد: </strong>
                      {selectedRegistrationDetail.rejectionReason}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hh-border pt-3 text-[11px] text-hh-muted">
                    <span>
                      تاریخ ثبت:{' '}
                      <span className="hh-tabular">
                        {formatJalaliDateTime(selectedRegistrationDetail.createdAt)}
                      </span>
                    </span>
                    {selectedRegistrationDetail.reviewedAt ? (
                      <span>
                        تاریخ بررسی:{' '}
                        <span className="hh-tabular">
                          {formatJalaliDateTime(selectedRegistrationDetail.reviewedAt)}
                        </span>
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    {selectedRegistrationDetail.status === 'PENDING' ? (
                      <>
                        <Button
                          size="sm"
                          isLoading={actionPending}
                          onClick={() => handleApproveRegistration(selectedRegistrationDetail.id)}
                          startIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        >
                          {selectedRegistrationDetail.requestType === 'STORE'
                            ? 'تایید و ایجاد فروشگاه'
                            : 'تایید و ایجاد سالن'}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setRejectingRegId(selectedRegistrationDetail.id);
                            setSelectedRegistrationId(null);
                          }}
                          startIcon={<XCircle className="h-3.5 w-3.5" />}
                        >
                          رد درخواست
                        </Button>
                      </>
                    ) : null}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedRegistrationId(null)}
                    >
                      بستن
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        ) : null}
      </div>
    </ConsoleShell>
  );
}

