'use client';

import { Globe, Layers, LifeBuoy, Lock, Megaphone, Settings, Trash2 } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { ConsoleShell } from '@/components/shells/ConsoleShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAdminSystemPage } from '@/hooks/pages/admin/useAdminSystemPage';
import { translateStatus } from '@/lib/labels';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type {
  AdPlacementEnum,
  ConfigCategoryEnum,
  LandingSectionTypeEnum,
} from '@/types';

import { ADMIN_CONSOLE_NAV } from './admin-nav';

const AD_PLACEMENTS: AdPlacementEnum[] = [
  'LANDING_HERO_TOP',
  'LOGIN_SCREEN_SIDE',
  'VENUE_LIST_BANNER',
  'MATCH_FORM_SPONSOR',
  'BOOKING_CHECKOUT_BANNER',
  'PLAYER_DASHBOARD_BANNER',
];

const AD_PLACEMENT_LABELS: Record<AdPlacementEnum, string> = {
  LANDING_HERO_TOP: 'بنر اصلی بالای لندینگ',
  LOGIN_SCREEN_SIDE: 'بنر کناری صفحه ورود',
  VENUE_LIST_BANNER: 'بنر لیست مجموعه‌ها',
  MATCH_FORM_SPONSOR: 'حامی فرم ساخت چالش',
  BOOKING_CHECKOUT_BANNER: 'بنر صفحه پرداخت رزرو',
  PLAYER_DASHBOARD_BANNER: 'بنر داشبورد بازیکن',
};

/**
 * A09–A12 — تیکتینگ پشتیبانی، تبلیغات، محتوای لندینگ و تنظیمات سامانه (Thin View)
 */
export function AdminSystemView() {
  const {
    activeTab,
    setActiveTab,
    activeNavHref,
    hasLoadError,
    loadErrorMessage,
    refetchAll,
    tickets,
    selectedTicketId,
    setSelectedTicketId,
    ticketDetail,
    replyBody,
    setReplyBody,
    isInternalNote,
    setIsInternalNote,
    assignAdminId,
    setAssignAdminId,
    handleAssignTicket,
    handleReplyTicket,
    handleUpdateTicketStatus,
    campaigns,
    selectedCampaignId,
    setSelectedCampaignId,
    banners,
    sponsorName,
    setSponsorName,
    bannerPlacement,
    setBannerPlacement,
    bannerTitle,
    setBannerTitle,
    bannerTargetUrl,
    setBannerTargetUrl,
    handleCreateCampaign,
    handleCreateBanner,
    handleDeleteBanner,
    landingSections,
    sectionKey,
    setSectionKey,
    sectionType,
    setSectionType,
    sectionTitle,
    setSectionTitle,
    sectionSubtitle,
    setSectionSubtitle,
    handleCreateSection,
    handleDeleteSection,
    handleMoveSectionUp,
    configs,
    configCategoryFilter,
    setConfigCategoryFilter,
    editingConfigKey,
    setEditingConfigKey,
    editingConfigValue,
    setEditingConfigValue,
    handleSaveConfig,
    landingSeo,
    isLoading,
    actionPending,
  } = useAdminSystemPage();

  return (
    <ConsoleShell
      consoleTitle="کنسول مدیریت پلتفرم"
      roleHeaderLabel="مدیر کل"
      pageTitle="پشتیبانی، تبلیغات، محتوای لندینگ و سئو"
      pageSubtitle="پاسخگویی تیکت با یادداشت محرمانه، مدیریت بنرهای اسپانسر، بخش‌های لندینگ و متغیرهای پویا"
      navItems={ADMIN_CONSOLE_NAV}
      activeNavHref={activeNavHref}
      requiredRole="ADMIN"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2 border-b border-hh-border pb-2">
          {[
            { id: 'support', label: 'میز تیکتینگ پشتیبانی' },
            { id: 'ads', label: 'کمپین و بنرهای تبلیغاتی' },
            { id: 'cms', label: 'مدیریت بخش‌های لندینگ' },
            { id: 'configs_seo', label: 'تنظیمات سامانه و سئو' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'support' | 'ads' | 'cms' | 'configs_seo')}
              className={`rounded-[var(--radius-sm)] px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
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
            <span>خطا در دریافت داده‌های سیستم: {loadErrorMessage}</span>
            <Button size="sm" variant="danger" onClick={refetchAll}>
              تلاش مجدد
            </Button>
          </Card>
        ) : null}

        {isLoading ? <CardListSkeleton /> : null}

        {/* A09: ADMIN SUPPORT & INTERNAL NOTES */}
        {activeTab === 'support' ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="flex flex-col gap-2 p-4 lg:col-span-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-hh-text">
                <LifeBuoy className="h-4 w-4 text-hh-cyan" />
                تیکت‌های پلتفرم
              </h2>
              {tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`flex flex-col gap-1 rounded-[var(--radius-sm)] border p-3 text-start text-xs ${
                    t.id === selectedTicketId
                      ? 'border-hh-purple bg-hh-purple/15'
                      : 'border-hh-border bg-hh-bg/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="hh-tabular font-bold text-hh-cyan">#{t.ticketNumber}</span>
                    <Badge variant={t.status === 'RESOLVED' ? 'green' : 'gold'}>
                      {translateStatus(t.status)}
                    </Badge>
                  </div>
                  <p className="truncate font-bold text-hh-text">{t.subject}</p>
                  <p className="text-[11px] text-hh-muted">{t.requesterDisplayName}</p>
                </button>
              ))}
            </Card>

            <Card className="flex flex-col gap-4 p-5 lg:col-span-8">
              {!ticketDetail ? (
                <EmptyState title="یک تیکت را از ستون کناری انتخاب کنید" />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hh-border pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-hh-text">
                        {ticketDetail.subject}
                      </h3>
                      <p className="text-xs text-hh-muted">
                        ارسال‌کننده: {ticketDetail.requesterDisplayName} ({ticketDetail.requesterRole})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleUpdateTicketStatus('RESOLVED')}
                      >
                        حل‌شده (RESOLVED)
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleUpdateTicketStatus('CLOSED')}
                      >
                        بستن
                      </Button>
                    </div>
                  </div>

                  <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                    {ticketDetail.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-[var(--radius-sm)] border p-3 text-xs ${
                          msg.internalNote
                            ? 'border-hh-gold/50 bg-hh-gold/10'
                            : 'border-hh-border bg-hh-bg/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-hh-text">
                            {msg.senderDisplayName}
                            {msg.internalNote ? (
                              <Badge variant="gold" className="ms-2">
                                <Lock className="me-1 inline h-3 w-3" />
                                یادداشت محرمانه سازمانی
                              </Badge>
                            ) : null}
                          </span>
                          <span className="hh-tabular text-[10px] text-hh-muted">
                            {formatJalaliDateTime(msg.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-line text-hh-text">{msg.body}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-hh-border pt-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={assignAdminId}
                        onChange={(e) => setAssignAdminId(e.target.value)}
                        placeholder="شناسه کارشناس ادمین (UUID) برای ارجاع..."
                        className="flex-1"
                      />
                      <Button size="sm" variant="secondary" onClick={handleAssignTicket}>
                        ارجاع تیکت
                      </Button>
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-hh-gold">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        className="accent-hh-gold"
                      />
                      ثبت به عنوان یادداشت محرمانه داخلی (پنهان از کاربر)
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Input
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          placeholder="متن پاسخ یا یادداشت محرمانه..."
                        />
                      </div>
                      <Button isLoading={actionPending} onClick={handleReplyTicket}>
                        ارسال
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </Card>
          </div>
        ) : null}

        {/* A10: ADS & 6 SLOTS */}
        {activeTab === 'ads' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Megaphone className="h-4 w-4 text-hh-pink" />
                کمپین اسپانسرها و بنرهای تبلیغاتی
              </h2>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    placeholder="نام اسپانسر جدید..."
                  />
                </div>
                <Button isLoading={actionPending} onClick={handleCreateCampaign}>
                  ساخت کمپین
                </Button>
              </div>

              <select
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="">انتخاب کمپین برای افزودن بنر...</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.sponsorName} ({translateStatus(c.status)})
                  </option>
                ))}
              </select>

              <select
                value={bannerPlacement}
                onChange={(e) => setBannerPlacement(e.target.value as AdPlacementEnum)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                {AD_PLACEMENTS.map((pl) => (
                  <option key={pl} value={pl}>
                    {AD_PLACEMENT_LABELS[pl]}
                  </option>
                ))}
              </select>

              <Input
                label="تیتر بنر"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
              />
              <Input
                label="لینک مقصد"
                value={bannerTargetUrl}
                onChange={(e) => setBannerTargetUrl(e.target.value)}
              />
              <Button
                isLoading={actionPending}
                disabled={!selectedCampaignId}
                onClick={handleCreateBanner}
              >
                افزودن بنر به کمپین
              </Button>
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-hh-text">بنرهای کمپین انتخاب‌شده</h2>
              {banners.length === 0 ? (
                <p className="text-xs text-hh-muted">بنری انتخاب یا ثبت نشده است.</p>
              ) : (
                banners.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-hh-text">{b.title || b.sponsorName}</p>
                      <p className="hh-tabular text-hh-cyan">
                        {AD_PLACEMENT_LABELS[b.placement] ?? b.placement} • نمایش:{' '}
                        {toPersianDigits(b.impressionCount)} • کلیک:{' '}
                        {toPersianDigits(b.clickCount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="حذف بنر"
                      onClick={() => handleDeleteBanner(b.id)}
                      className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </Card>
          </div>
        ) : null}

        {/* A11: HEADLESS LANDING CMS */}
        {activeTab === 'cms' ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Layers className="h-4 w-4 text-hh-purple" />
                افزودن بخش جدید در صفحه فرود
              </h2>
              <Input
                label="کلید یکتا (sectionKey)"
                value={sectionKey}
                onChange={(e) => setSectionKey(e.target.value)}
                placeholder="hero_summer_league"
              />
              <select
                value={sectionType}
                onChange={(e) => setSectionType(e.target.value as LandingSectionTypeEnum)}
                className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-2.5 text-xs text-hh-text"
              >
                <option value="HERO">بخش معرفی اصلی (هیرو)</option>
                <option value="FEATURE_CARDS">کارت‌های ویژگی</option>
                <option value="STATS_COUNTER">آمار و شمارنده</option>
                <option value="FAQ">سوالات متداول</option>
                <option value="TESTIMONIALS">نظرات کاربران</option>
                <option value="PRICING_PREVIEW">پیش‌نمایش تعرفه‌ها</option>
              </select>
              <Input
                label="تیتر سکشن"
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
              />
              <Input
                label="زیرتیتر سکشن"
                value={sectionSubtitle}
                onChange={(e) => setSectionSubtitle(e.target.value)}
              />
              <Button isLoading={actionPending} onClick={handleCreateSection}>
                انتشار سکشن در لندینگ
              </Button>
            </Card>

            <Card className="flex flex-col gap-3 p-5 lg:col-span-7">
              <h2 className="text-base font-bold text-hh-text">سکشن‌های فعلی لندینگ</h2>
              {landingSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-hh-text">{sec.title || sec.sectionKey}</span>
                      <Badge variant="purple">{sec.sectionType}</Badge>
                    </div>
                    <p className="text-hh-muted">{sec.sectionKey}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {idx > 0 ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMoveSectionUp(idx)}
                      >
                        انتقال به بالا
                      </Button>
                    ) : null}
                    <button
                      type="button"
                      aria-label="حذف سکشن"
                      onClick={() => handleDeleteSection(sec.id)}
                      className="rounded-lg p-1.5 text-hh-muted hover:bg-hh-red/10 hover:text-hh-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        ) : null}

        {/* A12: BUSINESS CONFIG & SEO */}
        {activeTab === 'configs_seo' ? (
          <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                  <Settings className="h-4 w-4 text-hh-gold" />
                  تنظیمات آنلاین و پارامترهای سامانه
                </h2>
                <select
                  value={configCategoryFilter}
                  onChange={(e) =>
                    setConfigCategoryFilter(e.target.value as ConfigCategoryEnum | 'ALL')
                  }
                  className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-3 py-1.5 text-xs text-hh-text"
                >
                  <option value="ALL">همه دسته‌ها</option>
                  <option value="BOOKING">رزرو و سانس‌ها</option>
                  <option value="MATCH">رقابت و مسابقات</option>
                  <option value="LOYALTY">باشگاه وفاداری</option>
                  <option value="BILLING">مالی و کارمزد</option>
                  <option value="SYSTEM">تنظیمات کلی سامانه</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                {configs.map((cfg) => (
                  <div
                    key={cfg.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 text-xs"
                  >
                    <div>
                      <span className="hh-tabular font-bold text-hh-cyan">{cfg.configKey}</span>
                      <p className="mt-0.5 text-hh-muted">{cfg.description || cfg.category}</p>
                    </div>
                    {editingConfigKey === cfg.configKey ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingConfigValue}
                          onChange={(e) => setEditingConfigValue(e.target.value)}
                          className="w-36"
                        />
                        <Button size="sm" isLoading={actionPending} onClick={handleSaveConfig}>
                          ذخیره
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Badge variant="gold" className="hh-tabular">
                          {cfg.configValue}
                        </Badge>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setEditingConfigKey(cfg.configKey);
                            setEditingConfigValue(cfg.configValue);
                          }}
                        >
                          ویرایش
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex flex-col gap-2 p-5 text-xs">
              <h2 className="flex items-center gap-2 text-base font-bold text-hh-text">
                <Globe className="h-4 w-4 text-hh-green" />
                رصد وضعیت سئو و متادیتای صفحه اول
              </h2>
              {landingSeo ? (
                <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3 leading-6">
                  <p className="font-bold text-hh-text">Meta Title: {landingSeo.metaTitle}</p>
                  <p className="text-hh-muted">Canonical: {landingSeo.canonicalUrl}</p>
                  <p className="text-hh-cyan">Robots: {landingSeo.robotsDirective}</p>
                </div>
              ) : (
                <p className="text-hh-muted">متادیتای سئو از بک‌اند یا پیش‌فرض محلی خوانده می‌شود.</p>
              )}
            </Card>
          </div>
        ) : null}
      </div>
    </ConsoleShell>
  );
}

