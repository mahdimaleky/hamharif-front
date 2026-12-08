// ============================================================================
// HAMHARIF (هم‌حریف) — Centralized Persian Enum & Status Label Translators
// ============================================================================

const STATUS_LABELS: Record<string, string> = {
  // Common / Entity Statuses
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  PENDING: 'در انتظار تایید',
  PENDING_REVIEW: 'در انتظار بررسی',
  APPROVED: 'تاییدشده',
  REJECTED: 'ردشده',
  VERIFIED: 'احرازشده',
  SUSPENDED: 'تعلیق‌شده',
  BANNED: 'مسدودشده',
  DRAFT: 'پیش‌نویس',
  PUBLISHED: 'منتشرشده',
  ARCHIVED: 'آرشیوشده',
  EXPIRED: 'منقضی‌شده',
  CANCELLED: 'لغوشده',
  CANCELED: 'لغوشده',
  COMPLETED: 'تکمیل‌شده',
  FINISHED: 'پایان‌یافته',
  CLOSED: 'بسته‌شده',
  OPEN: 'باز',

  // Bookings & Venues
  HOLD: 'در انتظار پرداخت',
  HELD: 'رزرو موقت',
  CONFIRMED: 'تاییدشده',
  CHECKED_IN: 'پذیرش‌شده',
  NO_SHOW: 'عدم حضور',
  MAINTENANCE: 'در حال تعمیر و نگهداری',
  AVAILABLE: 'آزاد',
  OCCUPIED: 'اشغال‌شده',
  RESERVED: 'رزروشده',
  PENDING_GUARDIAN_APPROVAL: 'در انتظار تایید والد',

  // Matches & Tournaments
  LOOKING_FOR_OPPONENT: 'در جستجوی حریف',
  CHALLENGED: 'چالش ارسال‌شده',
  CHALLENGE_SENT: 'دعوت ارسال‌شده',
  ACCEPTED: 'پذیرفته‌شده',
  SCHEDULED: 'زمان‌بندی‌شده',
  IN_PROGRESS: 'در حال برگزاری',
  ONGOING: 'در حال برگزاری',
  LIVE: 'در جریان',
  LIVE_ACTIVE: 'در جریان',
  RESULT_SUBMITTED: 'ثبت نتیجه',
  OFFICIALLY_COMPLETED: 'تاییدشده رسمی',
  DISPUTED: 'دارای اختلاف / داوری',
  SETTLED: 'نهایی و تسویه‌شده',
  REGISTRATION_OPEN: 'ثبت‌نام باز',
  REGISTRATION_CLOSED: 'پایان ثبت‌نام',
  UPCOMING: 'در پیش‌رو',
  WARNING_OVERPLAY: 'هشدار مصرف بالا',
  ELITE: 'نخبه',
  PRO: 'حرفه‌ای',
  OFFICIAL: 'مسابقه رسمی با داور',
  CASUAL: 'دوستانه',
  ONLINE_CASUAL: 'آنلاین دوستانه',
  IN_VENUE_OFFICIAL: 'حضوری رسمی',

  // Store & Escrow Orders
  PAID: 'محفوظ در امانت',
  HELD_IN_ESCROW: 'محفوظ در امانت',
  SHIPPED: 'ارسال‌شده',
  DELIVERED: 'تحویل داده‌شده',
  RELEASED: 'آزادشده برای فروشنده',
  REFUNDED: 'بازگشت وجه به خریدار',
  OUT_OF_STOCK: 'ناموجود',
  DISPUTE_OPEN: 'اختلاف باز',

  // Contracts & Payouts
  SIGNED: 'امضاشده',
  PENDING_SIGNATURE: 'در انتظار امضا',
  PROCESSING: 'در حال پردازش بانکی',
  FAILED: 'ناموفق',

  // Support Tickets
  WAITING_FOR_USER: 'در انتظار پاسخ کاربر',
  WAITING_FOR_SUPPORT: 'در انتظار پاسخ پشتیبانی',
  RESOLVED: 'حل‌شده',

  // Chat Room & Presence
  READ_ONLY: 'فقط‌خواندنی',
  MUTED: 'ساکت‌شده',

  // Ads
  PAUSED: 'متوقف‌شده',

  // Team Member
  INVITED: 'دعوت‌شده',
  REMOVED: 'حذف‌شده',
  LEFT: 'خارج‌شده',
};

const TIER_LABELS: Record<string, string> = {
  FREE: 'رایگان',
  BASIC: 'پایه',
  PLAYER_PRO: 'اشتراک حرفه‌ای بازیکن',
  VENUE_PRO: 'اشتراک حرفه‌ای مجموعه',
  BRONZE: 'برنز',
  SILVER: 'نقره',
  GOLD: 'طلایی',
  PLATINUM: 'پلاتینیوم',
  DIAMOND: 'الماس',
};

const ROLE_LABELS: Record<string, string> = {
  CAPTAIN: 'کاپیتان',
  CO_CAPTAIN: 'کمک‌کاپیتان',
  MEMBER: 'عضو اصلی',
  SUBSTITUTE: 'بازیکن ذخیره',
  COACH: 'مربی',
  VENUE_OPERATOR: 'اپراتور باجه',
  REFEREE: 'داور سالن',
  PLAYER: 'بازیکن',
  GUARDIAN: 'والد / سرپرست',
  OPERATOR: 'اپراتور سالن',
  VENUE_OWNER: 'مالک مجموعه',
  SELLER: 'فروشنده فروشگاه',
  ADMIN: 'مدیر کل',
};

const SKILL_LABELS: Record<string, string> = {
  BEGINNER: 'تازه‌کار',
  INTERMEDIATE: 'متوسط',
  ADVANCED: 'پیشرفته',
  PRO: 'حرفه‌ای',
};

const SOCKET_STATUS_LABELS: Record<string, string> = {
  CONNECTING: 'در حال اتصال',
  CONNECTED: 'متصل و زنده',
  RECONNECTING: 'اتصال مجدد...',
  DISCONNECTED: 'قطع‌شده',
};

const REGISTRATION_TYPE_LABELS: Record<string, string> = {
  VENUE: 'مجموعه',
  STORE: 'فروشگاه',
};

const VENUE_CATEGORY_LABELS: Record<string, string> = {
  GAMING_LOUNGE: 'گیم‌نت و سالن بازی',
  ESPORTS_ARENA: 'آرنا ورزش‌های الکترونیک',
  SPORTS_COMPLEX: 'مجموعه ورزشی',
  BILLIARD_CLUB: 'باشگاه بیلیارد و اسنوکر',
  BOARD_GAME_CAFE: 'کافه بردگیم',
  RECREATION_CENTER: 'مرکز تفریحات هیبریدی',
  OTHER: 'سایر',
};

const STORE_CATEGORY_LABELS: Record<string, string> = {
  DIGITAL_GAMING: 'گیمینگ دیجیتال و اکانت',
  SPORTS_GEAR: 'تجهیزات ورزشی',
  HYBRID: 'فروشگاه ترکیبی (گیمینگ و ورزشی)',
};

export function translateStatus(status?: string | null, fallback = 'نامشخص'): string {
  if (!status) return fallback;
  const normalized = status.trim().toUpperCase();
  return STATUS_LABELS[normalized] ?? status;
}

export function translateTier(tier?: string | null): string {
  if (!tier) return 'پایه';
  const normalized = tier.trim().toUpperCase();
  return TIER_LABELS[normalized] ?? tier;
}

export function translateTeamRole(role?: string | null): string {
  if (!role) return 'عضو';
  const normalized = role.trim().toUpperCase();
  return ROLE_LABELS[normalized] ?? role;
}

export function translateSkillLevel(skill?: string | null): string {
  if (!skill) return 'متوسط';
  const normalized = skill.trim().toUpperCase();
  return SKILL_LABELS[normalized] ?? skill;
}

export function translateSocketStatus(status?: string | null): string {
  if (!status) return 'آفلاین';
  const normalized = status.trim().toUpperCase();
  return SOCKET_STATUS_LABELS[normalized] ?? status;
}

export function translateRegistrationType(type?: string | null): string {
  if (!type) return 'نامشخص';
  const normalized = type.trim().toUpperCase();
  return REGISTRATION_TYPE_LABELS[normalized] ?? type;
}

export function translateVenueCategory(category?: string | null): string {
  if (!category) return 'نامشخص';
  const normalized = category.trim().toUpperCase();
  return VENUE_CATEGORY_LABELS[normalized] ?? category;
}

export function translateStoreCategory(category?: string | null): string {
  if (!category) return 'نامشخص';
  const normalized = category.trim().toUpperCase();
  return STORE_CATEGORY_LABELS[normalized] ?? category;
}
