import type { ConsoleNavItem } from '@/components/shells/ConsoleShell';
import { ROUTES } from '@/constants';

export const ADMIN_CONSOLE_NAV: ConsoleNavItem[] = [
  { href: ROUTES.ADMIN_HOME, label: 'نمای عملیات' },
  { href: `${ROUTES.ADMIN_HOME}?tab=venues`, label: 'همکاران و مجموعه‌ها' },
  { href: `${ROUTES.ADMIN_HOME}/moderation?tab=kyc`, label: 'مدارک والدین' },
  { href: `${ROUTES.ADMIN_HOME}/moderation?tab=matches`, label: 'نتیجه و رتبه' },
  { href: `${ROUTES.ADMIN_HOME}/moderation?tab=disputes`, label: 'اختلاف مسابقه' },
  { href: `${ROUTES.ADMIN_HOME}/moderation?tab=claims_stores`, label: 'فروشگاه و اختلافات' },
  { href: `${ROUTES.ADMIN_HOME}/finance?tab=settlements`, label: 'تسویه‌حساب' },
  { href: `${ROUTES.ADMIN_HOME}/finance?tab=catalog_loyalty`, label: 'بازی و ویژگی‌ها' },
  { href: `${ROUTES.ADMIN_HOME}/finance?tab=events_leagues`, label: 'استارلیگ و رویدادها' },
  { href: `${ROUTES.ADMIN_HOME}/system?tab=support`, label: 'پشتیبانی' },
  { href: `${ROUTES.ADMIN_HOME}/system?tab=ads`, label: 'تبلیغات' },
  { href: `${ROUTES.ADMIN_HOME}/system?tab=cms`, label: 'محتوا، سئو و قوانین' },
];

