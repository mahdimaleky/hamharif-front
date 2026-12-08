'use client';

import { Building2, CheckCircle2, Store } from 'lucide-react';
import Link from 'next/link';

import { LandingShell } from '@/components/shells/LandingShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { ROUTES } from '@/constants';
import { useVenueRegisterPage } from '@/hooks/pages/venues/useVenueRegisterPage';
import { translateRegistrationType } from '@/lib/labels';
import { toPersianDigits } from '@/lib/utils';
import type { StoreCategoryEnum, VenueCategoryEnum } from '@/types';

/**
 * UC-VEN-01 — صفحه عمومی ثبت درخواست همکاری (مجموعه بازی/ورزشی و فروشگاه) — Thin View
 */
export function VenueRegisterView() {
  const controller = useVenueRegisterPage();
  const isVenue = controller.requestType === 'VENUE';

  return (
    <LandingShell>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-4">
        <div className="flex flex-col gap-2 text-center">
          <div className="flex justify-center">
            <Badge variant="purple">ثبت‌نام همکاران هم‌حریف (مجموعه و فروشگاه)</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-hh-text sm:text-3xl">
            درخواست همکاری و عضویت در شبکه هم‌حریف
          </h1>
          <p className="text-xs leading-6 text-hh-muted sm:text-sm">
            صاحبان گیم‌نت‌ها، آرناها و سالن‌های ورزشی یا فروشندگان تجهیزات و کالاهای گیمینگ می‌توانند بدون نیاز به ورود قبلی درخواست همکاری ثبت کنند تا پس از بررسی تیم عملیات، پنل اختصاصی فعال شود.
          </p>
        </div>

        {controller.submittedRecord ? (
          <Card className="flex flex-col items-center gap-4 border-hh-green/40 p-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-hh-green" />
            <Badge variant={controller.submittedRecord.requestType === 'VENUE' ? 'cyan' : 'pink'}>
              {translateRegistrationType(controller.submittedRecord.requestType)}
            </Badge>
            <h2 className="text-lg font-extrabold text-hh-green">
              درخواست همکاری شما با موفقیت ثبت شد!
            </h2>
            <p className="text-xs leading-6 text-hh-muted">
              درخواست{' '}
              <strong>{translateRegistrationType(controller.submittedRecord.requestType)}</strong>{' '}
              «<strong>{controller.submittedRecord.businessName}</strong>» در صف بررسی تیم عملیات هم‌حریف قرار گرفت و نتیجه بررسی به شماره{' '}
              <span className="hh-tabular font-bold text-hh-text">
                {toPersianDigits(controller.submittedRecord.applicantMobile)}
              </span>{' '}
              اطلاع‌رسانی خواهد شد.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={ROUTES.LANDING}>
                <Button variant="secondary">بازگشت به صفحه اصلی</Button>
              </Link>
              <Link href={controller.submittedRecord.requestType === 'VENUE' ? ROUTES.VENUES : ROUTES.SHOP}>
                <Button>
                  {controller.submittedRecord.requestType === 'VENUE'
                    ? 'مشاهده مجموعه‌های فعال'
                    : 'مشاهده فروشگاه هم‌حریف'}
                </Button>
              </Link>
              <Button variant="ghost" onClick={controller.resetForNewSubmission}>
                ثبت درخواست جدید
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col gap-5 p-6">
            {/* Step 1: Request Type Switcher */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-hh-muted">
                گام اول: نوع کسب‌وکار همکار را انتخاب کنید
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => controller.setRequestType('VENUE')}
                  className={`flex items-start gap-3 rounded-[var(--radius-md)] border p-3.5 text-start transition ${
                    isVenue
                      ? 'border-hh-cyan bg-hh-cyan/10 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                      : 'border-hh-border bg-hh-bg/60 hover:border-hh-muted'
                  }`}
                >
                  <div
                    className={`mt-0.5 rounded-[var(--radius-sm)] p-2 ${
                      isVenue ? 'bg-hh-cyan/20 text-hh-cyan' : 'bg-hh-raised text-hh-muted'
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-extrabold text-hh-text">
                      ثبت مجموعه بازی / ورزشی
                    </span>
                    <span className="text-[11px] leading-5 text-hh-muted">
                      گیم‌نت، آرنا، پدل، فوتسال، بیلیارد و کافه بردگیم
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => controller.setRequestType('STORE')}
                  className={`flex items-start gap-3 rounded-[var(--radius-md)] border p-3.5 text-start transition ${
                    !isVenue
                      ? 'border-hh-pink bg-hh-pink/10 shadow-[0_0_20px_rgba(236,72,153,0.12)]'
                      : 'border-hh-border bg-hh-bg/60 hover:border-hh-muted'
                  }`}
                >
                  <div
                    className={`mt-0.5 rounded-[var(--radius-sm)] p-2 ${
                      !isVenue ? 'bg-hh-pink/20 text-hh-pink' : 'bg-hh-raised text-hh-muted'
                    }`}
                  >
                    <Store className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-extrabold text-hh-text">
                      ثبت فروشگاه تجهیزات و کالا
                    </span>
                    <span className="text-[11px] leading-5 text-hh-muted">
                      فروشگاه گیمینگ دیجیتال، لوازم جانبی و تجهیزات ورزشی
                    </span>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-hh-border pb-3">
              {isVenue ? (
                <Building2 className="h-5 w-5 text-hh-cyan" />
              ) : (
                <Store className="h-5 w-5 text-hh-pink" />
              )}
              <h2 className="text-base font-bold text-hh-text">
                {isVenue ? 'مشخصات مجموعه و متقاضی' : 'مشخصات فروشگاه و متقاضی'}
              </h2>
            </div>

            {/* Shared Core Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={isVenue ? 'نام مجموعه *' : 'نام فروشگاه *'}
                value={controller.businessName}
                onChange={(e) => controller.setBusinessName(e.target.value)}
                placeholder={
                  isVenue ? 'مثلاً باشگاه پدل و گیم آرنا نکسوس' : 'مثلاً فروشگاه تجهیزات گیمینگ آریا'
                }
              />

              {isVenue ? (
                <Select
                  label="دسته‌بندی مجموعه *"
                  value={controller.venueCategory}
                  onChange={(e) => controller.setVenueCategory(e.target.value as VenueCategoryEnum)}
                  options={controller.venueCategoryOptions.map((item) => ({
                    value: item.code,
                    label: item.name,
                  }))}
                />
              ) : (
                <Select
                  label="دسته‌بندی فروشگاه *"
                  value={controller.storeCategory}
                  onChange={(e) => controller.setStoreCategory(e.target.value as StoreCategoryEnum)}
                  options={controller.storeCategoryOptions}
                />
              )}

              <Input
                label="نام و نام خانوادگی مدیر / متقاضی *"
                value={controller.applicantName}
                onChange={(e) => controller.setApplicantName(e.target.value)}
                placeholder="مثلاً علی رضایی"
              />
              <Input
                label="شماره موبایل متقاضی *"
                dir="ltr"
                className="text-end"
                value={controller.applicantMobile}
                onChange={(e) => controller.setApplicantMobile(e.target.value)}
                placeholder="09123456789"
              />
            </div>

            {/* Geo Fields */}
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                label="استان *"
                value={controller.provinceId}
                onChange={(e) => controller.setProvinceId(e.target.value)}
                placeholder="انتخاب استان..."
                options={controller.provinces.map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
              />
              <Select
                label="شهر *"
                value={controller.cityId}
                onChange={(e) => controller.setCityId(e.target.value)}
                placeholder="انتخاب شهر..."
                options={controller.cities.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
              <Select
                label="محله (اختیاری)"
                value={controller.districtId}
                onChange={(e) => controller.setDistrictId(e.target.value)}
                placeholder="انتخاب محله..."
                options={controller.districts.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
            </div>

            {/* Contact Phones & Conditional Type-Specific Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="تلفن‌های تماس (با ویرگول جدا کنید) *"
                dir="ltr"
                className="text-end"
                value={controller.phoneInput}
                onChange={(e) => controller.setPhoneInput(e.target.value)}
                placeholder="02188001122, 09120000000"
              />

              {isVenue ? (
                <Input
                  label="تعداد تقریبی منابع / سیستم / زمین (اختیاری)"
                  type="number"
                  min={1}
                  dir="ltr"
                  className="text-end"
                  value={controller.estimatedResourcesCount}
                  onChange={(e) => controller.setEstimatedResourcesCount(e.target.value)}
                  placeholder="12"
                />
              ) : (
                <Input
                  label="ایمیل فروشگاه (اختیاری)"
                  type="email"
                  dir="ltr"
                  className="text-end"
                  value={controller.email}
                  onChange={(e) => controller.setEmail(e.target.value)}
                  placeholder="shop@example.com"
                />
              )}
            </div>

            {!isVenue ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="آدرس وب‌سایت فروشگاه (اختیاری)"
                  type="url"
                  dir="ltr"
                  className="text-end"
                  value={controller.websiteUrl}
                  onChange={(e) => controller.setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                />
                <Select
                  label="مجموعه مرتبط (اختیاری)"
                  value={controller.linkedVenueId}
                  onChange={(e) => controller.setLinkedVenueId(e.target.value)}
                  placeholder="فروشگاه مستقل (بدون مجموعه مرتبط)"
                  options={controller.linkedVenueOptions.map((venue) => ({
                    value: venue.id,
                    label: `${venue.name} (${venue.cityName})`,
                  }))}
                />
              </div>
            ) : null}

            <Input
              label="نشانی دقیق پستی *"
              value={controller.address}
              onChange={(e) => controller.setAddress(e.target.value)}
              placeholder="خیابان، کوچه، پلاک..."
            />

            <Textarea
              label={
                isVenue
                  ? 'توضیحات تجهیزات، کنسول‌ها و امکانات (اختیاری)'
                  : 'توضیحات کالاها، برندها و خدمات فروشگاه (اختیاری)'
              }
              rows={3}
              value={controller.description}
              onChange={(e) => controller.setDescription(e.target.value)}
              placeholder={
                isVenue
                  ? `مثلاً ${toPersianDigits(10)} دستگاه PS5، کافی‌شاپ و پارکینگ اختصاصی`
                  : 'مثلاً عرضه تجهیزات حرفه‌ای گیمینگ، صندلی و گیفت‌کارت با ارسال فوری'
              }
            />

            {controller.validationError ? (
              <div
                role="alert"
                className="rounded-[var(--radius-sm)] border border-hh-red/40 bg-hh-red/10 px-3 py-2 text-xs font-bold text-hh-red"
              >
                {controller.validationError}
              </div>
            ) : null}

            <Button
              fullWidth
              isLoading={controller.isPending}
              onClick={() => void controller.handleSubmit()}
            >
              {isVenue ? 'ارسال درخواست ثبت مجموعه' : 'ارسال درخواست ثبت فروشگاه'}
            </Button>
          </Card>
        )}
      </div>
    </LandingShell>
  );
}
