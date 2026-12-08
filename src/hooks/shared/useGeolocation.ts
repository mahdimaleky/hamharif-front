'use client';

import { useCallback, useEffect, useState } from 'react';

export type GeolocationPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';
export type GeolocationStatus =
  | 'idle'
  | 'locating'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'error';

export interface GeoCoords {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

const EARTH_RADIUS_KM = 6371;

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Centralized browser geolocation hook with permission monitoring,
 * clear Persian error states, and zero duplicate concurrent GPS requests.
 */
export function useGeolocation(initialCoords: GeoCoords | null = null) {
  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [permissionState, setPermissionState] = useState<GeolocationPermissionState>(() =>
    isSupported ? 'prompt' : 'unsupported',
  );
  const [status, setStatus] = useState<GeolocationStatus>(() =>
    isSupported ? (initialCoords ? 'granted' : 'idle') : 'unavailable',
  );
  const [coords, setCoords] = useState<GeoCoords | null>(initialCoords);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupported || !navigator.permissions?.query) return;
    let active = true;
    let statusHandle: PermissionStatus | null = null;

    navigator.permissions
      .query({ name: 'geolocation' })
      .then((perm) => {
        if (!active) return;
        statusHandle = perm;
        setPermissionState(perm.state as GeolocationPermissionState);
        perm.onchange = () => {
          if (!active) return;
          setPermissionState(perm.state as GeolocationPermissionState);
        };
      })
      .catch(() => {
        // Safari/older browsers throw on permissions.query('geolocation')
      });

    return () => {
      active = false;
      if (statusHandle) {
        statusHandle.onchange = null;
      }
    };
  }, [isSupported]);

  const requestLocation = useCallback(async (): Promise<GeoCoords | null> => {
    if (!isSupported) {
      const msg = 'مرورگر یا دستگاه شما از دریافت موقعیت مکانی (GPS) پشتیبانی نمی‌کند.';
      setStatus('unavailable');
      setPermissionState('unsupported');
      setError(msg);
      return null;
    }

    if (status === 'locating') {
      return coords;
    }

    setStatus('locating');
    setError(null);

    return new Promise<GeoCoords | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextCoords: GeoCoords = {
            latitude: Number(position.coords.latitude.toFixed(6)),
            longitude: Number(position.coords.longitude.toFixed(6)),
            accuracy: position.coords.accuracy,
          };
          setCoords(nextCoords);
          setPermissionState('granted');
          setStatus('granted');
          setError(null);
          resolve(nextCoords);
        },
        (geoErr) => {
          let message = 'دریافت موقعیت مکانی با خطا مواجه شد.';
          let nextStatus: GeolocationStatus = 'error';

          if (geoErr.code === 1) {
            nextStatus = 'denied';
            setPermissionState('denied');
            message =
              'دسترسی موقعیت مکانی توسط مرورگر رد شد. لطفاً از تنظیمات مرورگر اجازه Location را فعال کنید.';
          } else if (geoErr.code === 2) {
            nextStatus = 'unavailable';
            message = 'امکان تشخیص موقعیت مکانی در حال حاضر وجود ندارد.';
          } else if (geoErr.code === 3) {
            nextStatus = 'error';
            message = 'زمان دریافت موقعیت مکانی به پایان رسید. دوباره تلاش کنید.';
          }

          setStatus(nextStatus);
          setError(message);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10_000,
          maximumAge: 60_000,
        },
      );
    });
  }, [coords, isSupported, status]);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setError(null);
    setStatus(isSupported ? 'idle' : 'unavailable');
  }, [isSupported]);

  return {
    isSupported,
    permissionState,
    status,
    isLocating: status === 'locating',
    coords,
    error,
    requestLocation,
    clearLocation,
  };
}

