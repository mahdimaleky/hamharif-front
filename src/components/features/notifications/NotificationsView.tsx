'use client';

import { BellOff, BellRing, Check, CheckCheck } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { WorkspaceAwareShell } from '@/components/shells/WorkspaceAwareShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { useNotificationsPage } from '@/hooks/pages/useNotificationsPage';
import { cn, formatJalaliDateTime } from '@/lib/utils';

/**
 * X03 — مرکز اعلان‌ها و تغییر نقش / محیط کاری و شهر (Thin View)
 */
export function NotificationsView() {
  const {
    notifications,
    isLoading,
    isMarkingAll,
    isLoggingOutAll,
    handleNotificationClick,
    handleMarkAllRead,
    handleLogoutAllDevices,
    activeRole,
    availableRoles,
    roleLabels,
    activeVenue,
    managedVenues,
    activeCityName,
    provinces,
    cities,
    selectedProvinceId,
    setSelectedProvinceId,
    handleSwitchWorkspace,
    handleSelectCity,
    getCategoryTone,
    push,
  } = useNotificationsPage();

  return (
    <WorkspaceAwareShell
      requireAuth
      pageTitle="اعلان‌ها و محیط کاری"
      pageSubtitle="مشاهده اعلان‌های سیستم، مدیریت پوش نوتیفیکیشن و تنظیمات محیط"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-hh-text">اعلان‌ها و محیط کاری</h1>
          {notifications.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              isLoading={isMarkingAll}
              onClick={handleMarkAllRead}
              endIcon={<CheckCheck className="h-4 w-4 text-hh-purple" />}
            >
              همه خوانده‌شده علامت بزن
            </Button>
          ) : null}
        </div>

        {/* Web Push / PWA Device Notification Card */}
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-[var(--radius-sm)] bg-hh-purple/15 p-2 text-hh-purple">
              {push.isSubscribed ? (
                <BellRing className="h-4 w-4" />
              ) : (
                <BellOff className="h-4 w-4" />
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-hh-text">پوش نوتیفیکیشن دستگاه (PWA)</span>
                <Badge
                  variant={
                    !push.isSupported || push.permission === 'denied'
                      ? 'red'
                      : push.isSubscribed
                        ? 'green'
                        : 'gold'
                  }
                >
                  {!push.isSupported
                    ? 'پشتیبانی نمی‌شود'
                    : push.permission === 'denied'
                      ? 'مسدودشده در مرورگر'
                      : push.isSubscribed
                        ? 'فعال'
                        : push.permission === 'granted'
                          ? 'آماده اتصال سرور'
                          : 'غیرفعال'}
                </Badge>
              </div>
              <span className="text-hh-muted">
                دریافت فوری اعلان وضعیت رزرو، مسابقات، چت و تیکت‌ها روی این دستگاه
              </span>
            </div>
          </div>

          {push.isSupported ? (
            push.isSubscribed ? (
              <Button
                size="sm"
                variant="secondary"
                isLoading={push.isUpdating}
                onClick={() => void push.disablePush()}
              >
                غیرفعال‌سازی
              </Button>
            ) : (
              <Button
                size="sm"
                isLoading={push.isUpdating}
                onClick={() => void push.enablePush()}
              >
                فعال‌سازی اعلان
              </Button>
            )
          ) : null}
        </Card>

        {/* Notifications List */}
        {isLoading ? (
          <CardListSkeleton count={2} />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="اعلان جدیدی نداری"
            description="وقتی رزرو، مسابقه یا پیام جدیدی ثبت شود اینجا نمایش داده می‌شود."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => handleNotificationClick(notif.id, notif.isRead)}
                className={cn(
                  'w-full rounded-[var(--radius-md)] border p-4 text-start transition',
                  notif.isRead
                    ? 'border-hh-border bg-hh-surface/60 opacity-80'
                    : 'border-hh-purple/50 bg-hh-surface hover:border-hh-purple',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={getCategoryTone(notif.category)}>{notif.title}</Badge>
                  <span className="hh-tabular text-xs text-hh-muted">
                    {formatJalaliDateTime(notif.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-hh-text">{notif.body}</p>
              </button>
            ))}
          </div>
        )}

        {/* Workspace / Role Switcher (only shown when user has multiple roles) */}
        {availableRoles.length > 1 ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold text-hh-text">تغییر نقش و محیط کاری</h2>
            <div className="flex flex-col gap-2.5">
              {availableRoles.map((role) => {
                const isActive = activeRole === role;
                const contextVenueName = (activeVenue ?? managedVenues[0])?.venueName;
                const contextHint =
                  (role === 'OPERATOR' || role === 'VENUE_OWNER') && contextVenueName
                    ? ` / ${contextVenueName}`
                    : '';

                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSwitchWorkspace(role)}
                    className={cn(
                      'flex items-center justify-between rounded-[var(--radius-md)] border px-5 py-4 text-start transition',
                      isActive
                        ? 'border-hh-purple bg-hh-raised text-hh-purple'
                        : 'border-hh-border bg-hh-surface text-hh-text hover:border-hh-purple/50',
                    )}
                  >
                    <span className="text-sm font-bold">
                      {roleLabels[role]}
                      {contextHint}
                    </span>
                    {isActive ? <Check className="h-4 w-4 text-hh-purple" /> : null}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-hh-muted">تغییر نقش بدون خروج از حساب انجام می‌شود.</p>
          </section>
        ) : null}

        {/* Active City Switcher */}
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-hh-text">شهر فعال جستجو</h2>
            <Badge variant="cyan">{activeCityName}</Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="استان"
              placeholder="انتخاب استان"
              value={selectedProvinceId}
              onChange={(e) => setSelectedProvinceId(e.target.value)}
              options={provinces.map((p) => ({ value: p.id, label: p.name }))}
            />
            <Select
              label="شهر"
              placeholder="انتخاب شهر"
              value=""
              disabled={!selectedProvinceId}
              onChange={(e) => handleSelectCity(e.target.value)}
              options={cities.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
        </Card>

        {/* Account Security: Logout all devices */}
        <Card className="flex flex-wrap items-center justify-between gap-3 border-hh-red/35 p-5">
          <div>
            <h2 className="text-sm font-bold text-hh-text">امنیت نشست و دستگاه‌ها</h2>
            <p className="mt-1 text-xs text-hh-muted">
              لغو تمام توکن‌های فعال در همه دستگاه‌ها و مرورگرها به صورت آنی.
            </p>
          </div>
          <Button
            size="sm"
            variant="danger"
            isLoading={isLoggingOutAll}
            onClick={handleLogoutAllDevices}
          >
            خروج از همه دستگاه‌ها
          </Button>
        </Card>
      </div>
    </WorkspaceAwareShell>
  );
}

