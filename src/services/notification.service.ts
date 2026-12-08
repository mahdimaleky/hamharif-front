import { apiGet, apiGetPaged, apiPatch, apiPost } from './api-client';
import type {
  DeviceTokenResponse,
  NotificationResponse,
  PageableParams,
  RegisterDeviceTokenRequest,
  UnreadCountResponse,
} from '@/types';

export const notificationService = {
  listNotifications: (params?: PageableParams) =>
    apiGetPaged<NotificationResponse>('/notifications', { params }),

  getUnreadCount: () => apiGet<UnreadCountResponse>('/notifications/unread-count'),

  markAsRead: (id: string) => apiPatch<void>(`/notifications/${id}/read`),

  markAllAsRead: () => apiPatch<void>('/notifications/read-all'),

  registerDeviceToken: (payload: RegisterDeviceTokenRequest) =>
    apiPost<DeviceTokenResponse, RegisterDeviceTokenRequest>(
      '/notifications/devices/register',
      payload,
    ),

  unregisterDeviceToken: (fcmToken: string) =>
    apiPost<void, { fcmToken: string }>('/notifications/devices/unregister', { fcmToken }),

  logoutAllDevices: () => apiPost<void>('/notifications/devices/logout-all'),
};

