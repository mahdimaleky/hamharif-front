import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  ERROR_KEY_MESSAGES,
  ROUTES,
  SPRING_PAGE_ENDPOINTS,
} from '@/constants';
import { generateUuid } from '@/lib/utils';
import { useAuthSessionStore } from '@/stores/auth-session';
import type {
  ApiResponse,
  AuthTokenResponse,
  CursorPageResponse,
  ErrorResponse,
  PagedResponse,
  SpringPage,
  ValidationErrorItem,
} from '@/types';

// ============================================================================
// Configuration & Extended Request Options
// ============================================================================

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:8080/api/v1';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Skip injecting Authorization Bearer header */
    skipAuthHeader?: boolean;
    /** Do not redirect to /login on 401; used by public GETs & SSR fallbacks */
    allowAnonymousFallback?: boolean;
    /** Explicit Idempotency-Key header (e.g. booking confirm-payment) */
    idempotencyKey?: string;
  }
}

export type HamharifRequestConfig = AxiosRequestConfig;

interface InternalRetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuthHeader?: boolean;
  allowAnonymousFallback?: boolean;
  idempotencyKey?: string;
}

// ============================================================================
// Typed API Error
// ============================================================================

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errorCode: string;
  public readonly validationErrors?: ValidationErrorItem[];
  public readonly path?: string;
  public readonly timestamp?: string;
  public readonly traceId?: string;

  constructor(params: {
    message: string;
    status: number;
    errorCode: string;
    validationErrors?: ValidationErrorItem[];
    path?: string;
    timestamp?: string;
    traceId?: string;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.errorCode = params.errorCode;
    this.validationErrors = params.validationErrors;
    this.path = params.path;
    this.timestamp = params.timestamp;
    this.traceId = params.traceId;
  }

  public get isUnauthorized(): boolean {
    return this.status === 401;
  }

  public get isForbidden(): boolean {
    return this.status === 403;
  }

  public get isProhibitedChatContent(): boolean {
    return this.errorCode === 'error.chat.prohibited_content' || this.message.includes('prohibited');
  }
}

// ============================================================================
// Pagination Normalization (Spring Page<T> -> PagedResponse<T>)
// ============================================================================

export function isSpringPageEndpoint(url?: string): boolean {
  if (!url) return false;
  return SPRING_PAGE_ENDPOINTS.some((pattern) => url.includes(pattern));
}

export function isSpringPagePayload<T>(payload: unknown): payload is SpringPage<T> {
  if (!payload || typeof payload !== 'object') return false;
  const obj = payload as Record<string, unknown>;
  return (
    Array.isArray(obj.content) &&
    typeof obj.number === 'number' &&
    typeof obj.size === 'number' &&
    !('pageNumber' in obj)
  );
}

export function normalizePagedResponse<T>(
  payload: PagedResponse<T> | SpringPage<T> | T[] | Record<string, unknown>,
): PagedResponse<T> {
  if (Array.isArray(payload)) {
    return {
      content: payload,
      pageNumber: DEFAULT_PAGE,
      pageSize: payload.length || DEFAULT_PAGE_SIZE,
      totalElements: payload.length,
      totalPages: payload.length > 0 ? 1 : 0,
      isFirst: true,
      isLast: true,
      hasNext: false,
    };
  }

  if (isSpringPagePayload<T>(payload)) {
    const pageNumber = payload.number ?? payload.pageable?.pageNumber ?? DEFAULT_PAGE;
    const pageSize = payload.size ?? payload.pageable?.pageSize ?? DEFAULT_PAGE_SIZE;
    const totalPages = payload.totalPages ?? 0;
    const isFirst = typeof payload.first === 'boolean' ? payload.first : pageNumber <= 0;
    const isLast =
      typeof payload.last === 'boolean'
        ? payload.last
        : totalPages === 0 || pageNumber >= totalPages - 1;

    return {
      content: payload.content ?? [],
      pageNumber,
      pageSize,
      totalElements: payload.totalElements ?? 0,
      totalPages,
      isFirst,
      isLast,
      hasNext: !isLast && totalPages > 0,
    };
  }

  const paged = payload as Partial<PagedResponse<T>> & { items?: T[] };
  const content = paged.content ?? paged.items ?? [];
  return {
    content,
    pageNumber: paged.pageNumber ?? DEFAULT_PAGE,
    pageSize: paged.pageSize ?? DEFAULT_PAGE_SIZE,
    totalElements: paged.totalElements ?? content.length,
    totalPages: paged.totalPages ?? (content.length > 0 ? 1 : 0),
    isFirst: paged.isFirst ?? (paged.pageNumber ?? 0) === 0,
    isLast: paged.isLast ?? true,
    hasNext: paged.hasNext ?? false,
  };
}

export function emptyPagedResponse<T>(pageSize = DEFAULT_PAGE_SIZE): PagedResponse<T> {
  return {
    content: [],
    pageNumber: DEFAULT_PAGE,
    pageSize,
    totalElements: 0,
    totalPages: 0,
    isFirst: true,
    isLast: true,
    hasNext: false,
  };
}

// ============================================================================
// Single-Flight 401 Refresh Queue
// ============================================================================

interface PendingQueueItem {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}

let isRefreshing = false;
let pendingQueue: PendingQueueItem[] = [];

function flushPendingQueue(error: unknown, newToken: string | null): void {
  const queue = pendingQueue;
  pendingQueue = [];
  for (const item of queue) {
    if (error || !newToken) {
      item.reject(error);
    } else {
      item.resolve(newToken);
    }
  }
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return (
    url.includes('/auth/refresh-token') ||
    url.includes('/auth/otp/') ||
    url.includes('/auth/password/') ||
    url.includes('/auth/google')
  );
}

let authRedirectHandler: ((targetPath: string) => void) | null = null;

export function registerAuthRedirectHandler(handler: (targetPath: string) => void): () => void {
  authRedirectHandler = handler;
  return () => {
    if (authRedirectHandler === handler) {
      authRedirectHandler = null;
    }
  };
}

function redirectToLoginIfBrowser(): void {
  if (typeof window === 'undefined') return;
  const currentPath = window.location.pathname;
  if (currentPath !== ROUTES.LOGIN && currentPath !== ROUTES.VERIFY) {
    const nextParam = encodeURIComponent(currentPath + window.location.search);
    const targetPath = `${ROUTES.LOGIN}?next=${nextParam}`;
    if (authRedirectHandler) {
      authRedirectHandler(targetPath);
      return;
    }
    const absoluteUrl = new URL(targetPath, window.location.origin).toString();
    window.location.replace(absoluteUrl);
  }
}

// ============================================================================
// Axios Instance & Interceptors
// ============================================================================

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'fa',
  },
});

apiClient.interceptors.request.use((config: InternalRetryConfig) => {
  const correlationId =
    (config.headers['X-Correlation-Id'] as string | undefined) || generateUuid();
  const traceId = (config.headers['X-Trace-Id'] as string | undefined) || correlationId;

  config.headers['Accept-Language'] = 'fa';
  config.headers['X-Correlation-Id'] = correlationId;
  config.headers['X-Trace-Id'] = traceId;

  if (config.idempotencyKey) {
    config.headers['Idempotency-Key'] = config.idempotencyKey;
  }

  if (!config.skipAuthHeader && typeof window !== 'undefined') {
    const accessToken = useAuthSessionStore.getState().accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  return config;
});

function toApiClientError(error: AxiosError<ErrorResponse>): ApiClientError {
  const responseData = error.response?.data;
  const status = error.response?.status ?? responseData?.status ?? 0;
  const errorCode =
    responseData?.errorCode ?? (status === 0 ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR');
  const fallbackMessage =
    ERROR_KEY_MESSAGES[errorCode] ??
    ERROR_KEY_MESSAGES.UNKNOWN_ERROR ??
    'خطای غیرمنتظره‌ای رخ داد.';

  return new ApiClientError({
    message: responseData?.message || fallbackMessage,
    status,
    errorCode,
    validationErrors: responseData?.validationErrors,
    path: responseData?.path ?? error.config?.url,
    timestamp: responseData?.timestamp,
    traceId: error.response?.headers?.['x-trace-id'] as string | undefined,
  });
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as InternalRetryConfig | undefined;
    const status = error.response?.status;

    if (!originalRequest || status !== 401 || originalRequest._retry || isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(toApiClientError(error));
    }

    // Server-side calls or explicit public fallbacks must never attempt browser redirects
    if (typeof window === 'undefined') {
      return Promise.reject(toApiClientError(error));
    }

    const session = useAuthSessionStore.getState();
    const refreshToken = session.refreshToken;

    if (!refreshToken) {
      if (!originalRequest.allowAnonymousFallback) {
        session.clearSession();
        redirectToLoginIfBrowser();
      }
      return Promise.reject(toApiClientError(error));
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      })
        .then((newAccessToken) => {
          originalRequest._retry = true;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        })
        .catch((queueErr) => Promise.reject(queueErr));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshResponse = await axios.post<ApiResponse<AuthTokenResponse>>(
        `${API_BASE_URL}/auth/refresh-token`,
        { refreshToken },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept-Language': 'fa',
            'X-Correlation-Id': generateUuid(),
          },
          timeout: 15_000,
        },
      );

      const tokenPayload = refreshResponse.data?.data;
      if (!tokenPayload?.accessToken) {
        throw new Error('error.auth.invalid_refresh_token');
      }

      session.updateTokens(
        tokenPayload.accessToken,
        tokenPayload.refreshToken,
        tokenPayload.expiresIn,
      );
      if (tokenPayload.user) {
        session.setUser(tokenPayload.user);
      }

      flushPendingQueue(null, tokenPayload.accessToken);
      originalRequest.headers.Authorization = `Bearer ${tokenPayload.accessToken}`;
      return apiClient(originalRequest);
    } catch {
      flushPendingQueue(toApiClientError(error), null);
      session.clearSession();
      if (!originalRequest.allowAnonymousFallback) {
        redirectToLoginIfBrowser();
      }
      return Promise.reject(toApiClientError(error));
    } finally {
      isRefreshing = false;
    }
  },
);

// ============================================================================
// Typed Request & Fallback Helpers
// ============================================================================

/**
 * Normalizes backend list responses whether returned as:
 * - `ApiResponse<T[]>` (`{ data: [...] }`)
 * - `ApiResponse<PagedResponse<T> | SpringPage<T>>` (`{ data: { content: [...] } }`)
 * - Direct array `[...]` or `{ content: [...] }` / `{ items: [...] }`
 */
export function normalizeListPayload<T>(raw: unknown): T[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== 'object') return [];

  const obj = raw as Record<string, unknown>;
  if ('data' in obj && obj.data !== undefined && obj.data !== raw) {
    return normalizeListPayload<T>(obj.data);
  }
  if (Array.isArray(obj.content)) return obj.content as T[];
  if (Array.isArray(obj.items)) return obj.items as T[];
  if (Array.isArray(obj.games)) return obj.games as T[];
  if (Array.isArray(obj.results)) return obj.results as T[];
  return [];
}

/**
 * Fetches an array/list resource cleanly with automatic shape unwrapping.
 * When `allowAnonymousFallback` is true and an authenticated request gets 401
 * (e.g., stale token on a public GET endpoint), retries once without auth header.
 */
export async function apiGetList<T>(
  url: string,
  config?: HamharifRequestConfig,
): Promise<T[]> {
  try {
    const response = await apiClient.get<unknown>(url, config);
    return normalizeListPayload<T>(response.data);
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      err.status === 401 &&
      config?.allowAnonymousFallback &&
      !config?.skipAuthHeader
    ) {
      const retryResponse = await apiClient.get<unknown>(url, {
        ...config,
        skipAuthHeader: true,
      });
      return normalizeListPayload<T>(retryResponse.data);
    }
    throw err;
  }
}

export async function apiGet<T>(url: string, config?: HamharifRequestConfig): Promise<T> {
  try {
    const response = await apiClient.get<ApiResponse<T> | T>(url, config);
    const body = response.data as ApiResponse<T> | T;
    if (body && typeof body === 'object' && 'data' in body && body.data !== undefined) {
      return body.data as T;
    }
    return body as T;
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      err.status === 401 &&
      config?.allowAnonymousFallback &&
      !config?.skipAuthHeader
    ) {
      const retryResponse = await apiClient.get<ApiResponse<T> | T>(url, {
        ...config,
        skipAuthHeader: true,
      });
      const retryBody = retryResponse.data as ApiResponse<T> | T;
      if (retryBody && typeof retryBody === 'object' && 'data' in retryBody && retryBody.data !== undefined) {
        return retryBody.data as T;
      }
      return retryBody as T;
    }
    throw err;
  }
}

export async function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  config?: HamharifRequestConfig,
): Promise<T> {
  const response = await apiClient.post<ApiResponse<T>>(url, body, config);
  return response.data.data as T;
}

export async function apiPut<T, B = unknown>(
  url: string,
  body?: B,
  config?: HamharifRequestConfig,
): Promise<T> {
  const response = await apiClient.put<ApiResponse<T>>(url, body, config);
  return response.data.data as T;
}

export async function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  config?: HamharifRequestConfig,
): Promise<T> {
  const response = await apiClient.patch<ApiResponse<T>>(url, body, config);
  return response.data.data as T;
}

export async function apiDelete<T = void>(
  url: string,
  config?: HamharifRequestConfig,
): Promise<T> {
  const response = await apiClient.delete<ApiResponse<T>>(url, config);
  return response.data.data as T;
}

/**
 * Fetches paginated data and automatically normalizes Spring Data `Page<T>`
 * (used by 9 backend endpoints) into `PagedResponse<T>`.
 */
export async function apiGetPaged<T>(
  url: string,
  config?: HamharifRequestConfig,
): Promise<PagedResponse<T>> {
  const response = await apiClient.get<unknown>(url, config);
  const body = response.data;
  if (!body) {
    return emptyPagedResponse<T>();
  }
  const raw =
    typeof body === 'object' && !Array.isArray(body) && 'data' in body
      ? (body as ApiResponse<PagedResponse<T> | SpringPage<T> | T[]>).data
      : body;
  if (!raw) {
    return emptyPagedResponse<T>();
  }
  return normalizePagedResponse<T>(raw as PagedResponse<T> | SpringPage<T> | T[]);
}

/**
 * Fetches cursor-paginated chat history (`CursorPageResponse<T>`).
 */
export async function apiGetCursorPage<T>(
  url: string,
  config?: HamharifRequestConfig,
): Promise<CursorPageResponse<T>> {
  const response = await apiClient.get<ApiResponse<CursorPageResponse<T>>>(url, config);
  return (
    response.data.data ?? {
      items: [],
      hasMore: false,
    }
  );
}

/**
 * Safe GET wrapper for public/SSR/landing routes whose backend endpoints
 * currently lack `permitAll()` in `SecurityConfig` and return 401 when unauthenticated.
 * Never triggers login redirect; returns `fallback` on 401, 403, or transient network failure.
 */
export async function safePublicGet<T>(
  url: string,
  fallback: T,
  config?: HamharifRequestConfig,
): Promise<T> {
  try {
    const response = await apiClient.get<ApiResponse<T>>(url, {
      ...config,
      allowAnonymousFallback: true,
    });
    return response.data.data ?? fallback;
  } catch (err) {
    if (err instanceof ApiClientError && (err.status === 401 || err.status === 403 || err.status === 0)) {
      return fallback;
    }
    return fallback;
  }
}

export async function safePublicPagedGet<T>(
  url: string,
  config?: HamharifRequestConfig,
): Promise<PagedResponse<T>> {
  try {
    return await apiGetPaged<T>(url, {
      ...config,
      allowAnonymousFallback: true,
    });
  } catch {
    return emptyPagedResponse<T>();
  }
}

