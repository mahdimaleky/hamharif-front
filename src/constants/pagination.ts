export const DEFAULT_PAGE = 0;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/**
 * Exact 9 backend endpoints that return Spring Data `Page<T>` inside `ApiResponse<Page<T>>`
 * instead of `PagedResponse<T>` (per ../docs/FRONTEND_API_CONTRACT.md Section 1.4).
 */
export const SPRING_PAGE_ENDPOINTS = [
  '/players/rank-claims/pending',
  '/bookings/open-lobbies',
  '/admin/cms/campaigns',
  '/teams',
  '/support/tickets',
  '/admin/support/tickets',
  '/chat/conversations',
  '/chat/conversations/venue/',
  '/messages',
] as const;

/**
 * Domain timing defaults (also synced dynamically from `/api/v1/configs/public`).
 */
export const DOMAIN_DEFAULTS = {
  BOOKING_HOLD_EXPIRY_MINUTES: 10,
  BOOKING_CANCELLATION_DEADLINE_HOURS: 2,
  BOOKING_CANCELLATION_PENALTY_PERCENT: 20,
  MATCH_PAYMENT_DEADLINE_MINUTES: 15,
  REVENGE_DUEL_WINDOW_MINUTES: 30,
  DISPUTE_WINDOW_HOURS: 24,
  CHAT_MATCH_ROOM_READ_ONLY_HOURS: 24,
  STORE_ORDER_AUTO_COMPLETE_HOURS: 48,
  ONLINE_MATCH_DAILY_FREE_LIMIT: 5,
  GUARDIAN_MANDATORY_AGE_THRESHOLD: 12,
  GUARDIAN_OPTIONAL_AGE_THRESHOLD: 15,
} as const;

