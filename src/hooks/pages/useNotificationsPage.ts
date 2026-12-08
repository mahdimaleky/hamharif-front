'use client';

import { ArrowLeft, Check, CheckCheck, MapPin } from 'lucide-react';
import { useCallback, useState } from 'react';

import {
  useCitiesQuery,
  useProvincesQuery,
} from '@/hooks/queries/useAuthQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/hooks/queries/useNotificationSupportQueries';
import { usePushNotifications } from '@/hooks/shared/usePushNotifications';
import { useWorkspace, WORKSPACE_LABELS } from '@/hooks/shared/useWorkspace';
import { notificationService } from '@/services/notification.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { NotificationCategoryEnum, WorkspaceRole } from '@/types';

const CATEGORY_TONE_MAP: Record<NotificationCategoryEnum, 'green' | 'gold' | 'cyan' | 'purple' | 'pink'> = {
  BOOKING: 'green',
  MATCH: 'gold',
  LOYALTY: 'gold',
  SOCIAL: 'purple',
  SUBSCRIPTION: 'purple',
  SECURITY: 'cyan',
  SUPPORT: 'cyan',
  GUARDIAN: 'green',
  EVENT: 'pink',
  TOURNAMENT: 'pink',
  SYSTEM: 'cyan',
  CHAT: 'purple',
  QUEST: 'gold',
};

/**
 * X03 — مرکز اعلان‌ها و سوییچر نقش / محیط کاری و شهر
 */
export function useNotificationsPage() {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const clearSession = useAuthSessionStore((s) => s.clearSession);
  const workspace = useWorkspace();
  const push = usePushNotifications();
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>('');
  const [page, setPage] = useState(0);

  const notificationsQuery = useNotificationsQuery(page);
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();
  const provincesQuery = useProvincesQuery();
  const citiesQuery = useCitiesQuery(selectedProvinceId || undefined);

  const logoutAllMutation = useDomainMutation({
    mutationFn: () => notificationService.logoutAllDevices(),
    successMessage: 'تمام نشست‌های فعال شما در دستگاه‌های دیگر بسته شدند.',
    onSuccess: () => {
      clearSession();
    },
  });

  const handleNotificationClick = useCallback(
    (id: string, isRead: boolean) => {
      if (!isRead) {
        markReadMutation.mutate(id);
      }
    },
    [markReadMutation],
  );

  const handleMarkAllRead = useCallback(() => {
    markAllMutation.mutate();
  }, [markAllMutation]);

  const handleSwitchWorkspace = useCallback(
    (role: WorkspaceRole) => {
      workspace.switchWorkspace(role, { navigate: true });
    },
    [workspace],
  );

  const handleSelectCity = useCallback(
    (cityId: string) => {
      const city = (citiesQuery.data ?? []).find((c) => c.id === cityId);
      if (city) {
        workspace.setActiveCity(city.id, city.name);
      }
    },
    [citiesQuery.data, workspace],
  );

  return {
    isAuthenticated: Boolean(accessToken),
    notifications: notificationsQuery.data?.content ?? [],
    pageNumber: notificationsQuery.data?.pageNumber ?? 0,
    totalPages: notificationsQuery.data?.totalPages ?? 1,
    isLoading: notificationsQuery.isLoading,
    isMarkingAll: markAllMutation.isPending,
    isLoggingOutAll: logoutAllMutation.isPending,
    setPage,
    handleNotificationClick,
    handleMarkAllRead,
    handleLogoutAllDevices: () => logoutAllMutation.mutate(),
    activeRole: workspace.activeRole,
    availableRoles: workspace.availableRoles,
    roleLabels: WORKSPACE_LABELS,
    activeVenue: workspace.activeVenue,
    managedVenues: workspace.managedVenues,
    activeCityName: workspace.activeCityName,
    provinces: provincesQuery.data ?? [],
    cities: citiesQuery.data ?? [],
    selectedProvinceId,
    setSelectedProvinceId,
    handleSwitchWorkspace,
    handleSelectCity,
    getCategoryTone: (cat: NotificationCategoryEnum) => CATEGORY_TONE_MAP[cat] ?? 'cyan',
    push,
    icons: { ArrowLeft, Check, CheckCheck, MapPin },
  };
}

