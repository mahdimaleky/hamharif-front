'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

import { resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { notificationService } from '@/services/notification.service';
import { useAuthSessionStore } from '@/stores/auth-session';

const PUSH_TOKEN_STORAGE_KEY = 'hh-push-device-token';
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || '';

export type PushPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

const noopSubscribe = () => () => {};

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  );
}

function getPermissionSnapshot(): PushPermissionState {
  if (!getPushSupported()) return 'unsupported';
  return Notification.permission as PushPermissionState;
}

function getStoredTokenSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(PUSH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(PUSH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

/**
 * Best-effort cleanup of stored Web Push / FCM token on explicit logout.
 */
export async function unregisterStoredPushTokenOnLogout(): Promise<void> {
  const token = getStoredTokenSnapshot();
  if (!token) return;
  try {
    await notificationService.unregisterDeviceToken(token);
  } catch {
    // Best-effort unregister on logout
  } finally {
    saveStoredToken(null);
  }
}

/**
 * Manages PWA Web Push / FCM permission, ServiceWorker PushSubscription,
 * and backend `/notifications/devices/register|unregister` lifecycle.
 */
export function usePushNotifications() {
  const { showToast } = useToast();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const isSupported = useSyncExternalStore(noopSubscribe, getPushSupported, () => false);
  const initialPermission = useSyncExternalStore(
    noopSubscribe,
    getPermissionSnapshot,
    () => 'unsupported' as PushPermissionState,
  );
  const [permissionOverride, setPermissionOverride] = useState<PushPermissionState | null>(null);
  const [registeredToken, setRegisteredToken] = useState<string | null>(() =>
    getStoredTokenSnapshot(),
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const permission = permissionOverride ?? initialPermission;
  const isSubscribed = Boolean(registeredToken) && permission === 'granted';

  const enablePush = useCallback(async () => {
    if (!isSupported) {
      showToast('مرورگر فعلی از اعلان‌های پوش (Web Push) پشتیبانی نمی‌کند.', {
        variant: 'warning',
      });
      return;
    }

    if (!accessToken) {
      showToast('برای فعال‌سازی اعلان‌های دستگاه ابتدا وارد حساب شوید.', {
        variant: 'warning',
      });
      return;
    }

    setIsUpdating(true);
    try {
      const result = await Notification.requestPermission();
      setPermissionOverride(result as PushPermissionState);

      if (result === 'denied') {
        showToast(
          'دسترسی اعلان‌ها مسدود شده است. از تنظیمات مرورگر اعلان این سایت را مجاز کنید.',
          { variant: 'warning' },
        );
        return;
      }

      if (result !== 'granted') {
        showToast('اجازه دریافت اعلان تایید نشد.', { variant: 'info' });
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription && VAPID_PUBLIC_KEY) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      if (!subscription) {
        showToast(
          'اجازه مرورگر صادر شد، اما کلید عمومی Web Push (VAPID) یا پیکربندی FCM وب در سرور تنظیم نشده است.',
          { variant: 'info' },
        );
        return;
      }

      const serializedToken = JSON.stringify(subscription.toJSON());
      await notificationService.registerDeviceToken({
        fcmToken: serializedToken,
        platform: 'WEB',
      });

      saveStoredToken(serializedToken);
      setRegisteredToken(serializedToken);
      showToast('پوش نوتیفیکیشن دستگاه با موفقیت فعال و ثبت شد.', { variant: 'success' });
    } catch (err) {
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsUpdating(false);
    }
  }, [accessToken, isSupported, showToast]);

  const disablePush = useCallback(async () => {
    setIsUpdating(true);
    try {
      if (isSupported) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          await subscription.unsubscribe();
        }
      }

      const tokenToRemove = registeredToken ?? getStoredTokenSnapshot();
      if (tokenToRemove && accessToken) {
        await notificationService.unregisterDeviceToken(tokenToRemove);
      }

      saveStoredToken(null);
      setRegisteredToken(null);
      showToast('پوش نوتیفیکیشن این دستگاه غیرفعال شد.', { variant: 'info' });
    } catch (err) {
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsUpdating(false);
    }
  }, [accessToken, isSupported, registeredToken, showToast]);

  return {
    isSupported,
    permission,
    hasVapidKey: Boolean(VAPID_PUBLIC_KEY),
    isSubscribed,
    isUpdating,
    enablePush,
    disablePush,
  };
}
