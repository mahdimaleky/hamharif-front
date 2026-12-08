import { clsx, type ClassValue } from 'clsx';
import {
  differenceInYears,
  format as formatJalaliDate,
  isValid,
  newDate as newJalaliDate,
  parseISO,
} from 'date-fns-jalali';
import { twMerge } from 'tailwind-merge';

import { ERROR_KEY_MESSAGES } from '@/constants';
import type { ErrorResponse, JwtClaims, ValidationErrorItem } from '@/types';

/**
 * Merge Tailwind CSS utility classes safely.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Convert Latin digits to Persian digits for UI presentation only.
 */
export function toPersianDigits(value: string | number): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
}

/**
 * Normalize Persian and Arabic-Indic digits to ASCII digits before validation and API requests.
 */
export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/**
 * Convert Jalali birth date parts (e.g. 1380/06/15) into Gregorian ISO-8601 `YYYY-MM-DD`
 * and calculate exact age in years.
 */
export function jalaliPartsToIsoBirthDate(
  jy: number,
  jm: number,
  jd: number,
): { isoDate: string; age: number } | null {
  if (
    !Number.isInteger(jy) ||
    !Number.isInteger(jm) ||
    !Number.isInteger(jd) ||
    jy < 1300 ||
    jy > 1410 ||
    jm < 1 ||
    jm > 12 ||
    jd < 1 ||
    jd > 31
  ) {
    return null;
  }
  const date = newJalaliDate(jy, jm - 1, jd);
  if (!isValid(date)) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return {
    isoDate: `${year}-${month}-${day}`,
    age: differenceInYears(new Date(), date),
  };
}

/**
 * Format an IRR amount for display.
 * Backend and state ALWAYS store Iranian Rials (IRR).
 * Toman conversion (`amountIrr / 10`) is strictly for user-facing display.
 */
export function formatCurrencyIrr(
  amountIrr: number | null | undefined,
  options?: {
    unit?: 'TOMAN' | 'IRR';
    withUnitLabel?: boolean;
  },
): string {
  const unit = options?.unit ?? 'TOMAN';
  const withUnitLabel = options?.withUnitLabel ?? true;

  if (amountIrr === null || amountIrr === undefined || Number.isNaN(amountIrr)) {
    return withUnitLabel ? (unit === 'TOMAN' ? '۰ تومان' : '۰ ریال') : '۰';
  }

  const displayValue = unit === 'TOMAN' ? Math.round(amountIrr / 10) : Math.round(amountIrr);
  const formatted = new Intl.NumberFormat('fa-IR').format(displayValue);

  if (!withUnitLabel) {
    return formatted;
  }

  return unit === 'TOMAN' ? `${formatted} تومان` : `${formatted} ریال`;
}

/**
 * Format an ISO-8601 date/timestamp into Jalali calendar in Asia/Tehran timezone for UI display.
 * Never transmit Jalali strings to the backend; API always expects Gregorian ISO-8601.
 */
export function formatJalali(
  isoInput: string | Date | null | undefined,
  pattern = 'yyyy/MM/dd',
): string {
  if (!isoInput) return '';
  const date = typeof isoInput === 'string' ? parseISO(isoInput) : isoInput;
  if (!isValid(date)) return '';
  return toPersianDigits(formatJalaliDate(date, pattern));
}

export function formatJalaliDateTime(isoInput: string | Date | null | undefined): string {
  return formatJalali(isoInput, 'yyyy/MM/dd • HH:mm');
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const raw =
    hours > 0
      ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
      : `${pad(minutes)}:${pad(seconds)}`;
  return toPersianDigits(raw);
}

/**
 * Generate a UUID string for X-Correlation-Id, X-Trace-Id, and Idempotency-Key headers.
 */
export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const val = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

/**
 * Decode JWT payload safely without external dependencies (display/routing hints only;
 * authorization is always enforced by the backend).
 */
export function decodeJwtClaims(token: string | null | undefined): JwtClaims | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2 || !parts[1]) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload =
      typeof window !== 'undefined'
        ? decodeURIComponent(
            atob(base64)
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join(''),
          )
        : Buffer.from(base64, 'base64').toString('utf-8');
    return JSON.parse(jsonPayload) as JwtClaims;
  } catch {
    return null;
  }
}

/**
 * Resolve a user-facing Persian message from a backend ErrorResponse or unknown error.
 */
export function resolveErrorMessage(error: unknown, fallback?: string): string {
  if (error && typeof error === 'object') {
    const maybeErr = error as Partial<ErrorResponse> & { message?: string; errorCode?: string };
    if (maybeErr.message && maybeErr.message.trim().length > 0) {
      return maybeErr.message;
    }
    if (maybeErr.errorCode && ERROR_KEY_MESSAGES[maybeErr.errorCode]) {
      return ERROR_KEY_MESSAGES[maybeErr.errorCode]!;
    }
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return ERROR_KEY_MESSAGES[error.message] ?? error.message;
  }
  return fallback ?? ERROR_KEY_MESSAGES.UNKNOWN_ERROR ?? 'خطای غیرمنتظره‌ای رخ داد.';
}

/**
 * Extract backend `ErrorResponse.validationErrors` into a flat `{ field: message }` dictionary.
 */
export function extractValidationErrors(error: unknown): Record<string, string> {
  if (!error || typeof error !== 'object') return {};
  const maybeErr = error as { validationErrors?: ValidationErrorItem[] };
  if (!Array.isArray(maybeErr.validationErrors) || maybeErr.validationErrors.length === 0) {
    return {};
  }
  const mapped: Record<string, string> = {};
  for (const item of maybeErr.validationErrors) {
    if (!item?.field || !item?.message) continue;
    const normalizedField = item.field.includes('.') ? item.field.split('.').pop()! : item.field;
    if (!mapped[normalizedField]) {
      mapped[normalizedField] = item.message;
    }
  }
  return mapped;
}

/**
 * Maps backend `validationErrors` onto react-hook-form `setError`. Returns true if any field error matched.
 */
export function applyFormValidationErrors<TField extends string>(
  error: unknown,
  setError: (field: TField, err: { type: 'server'; message: string }) => void,
  allowedFields?: readonly TField[],
): boolean {
  const fieldErrors = extractValidationErrors(error);
  let applied = false;
  for (const [field, message] of Object.entries(fieldErrors)) {
    if (!allowedFields || allowedFields.includes(field as TField)) {
      setError(field as TField, { type: 'server', message });
      applied = true;
    }
  }
  return applied;
}

/**
 * Resolve relative backend gateway URLs (e.g. `/api/v1/payments/mock-gateway?...`)
 * against the backend API origin rather than the frontend Next.js origin.
 */
export function resolveGatewayRedirectUrl(gatewayUrl: string): string {
  if (/^https?:\/\//i.test(gatewayUrl)) {
    return gatewayUrl;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';
  try {
    const apiOrigin = new URL(apiBase).origin;
    return new URL(gatewayUrl, apiOrigin).toString();
  } catch {
    return gatewayUrl;
  }
}

