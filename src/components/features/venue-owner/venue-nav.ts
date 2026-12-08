import type { ConsoleNavItem } from '@/components/shells/ConsoleShell';
import { ROUTES } from '@/constants';

export const VENUE_CONSOLE_NAV: ConsoleNavItem[] = [
  { href: ROUTES.VENUE_OWNER_HOME, label: 'شعب، تجهیزات و ساعت خوش' },
  { href: `${ROUTES.VENUE_OWNER_HOME}/staff`, label: 'پرسنل و نظرات مشتریان' },
  { href: `${ROUTES.VENUE_OWNER_HOME}/finance`, label: 'دفترکل مالی و قرارداد' },
  { href: `${ROUTES.VENUE_OWNER_HOME}/events`, label: 'تورنمنت، رویداد و اشتراک' },
];

