import type { ConsoleNavItem } from '@/components/shells/ConsoleShell';
import { ROUTES } from '@/constants';

export const SELLER_CONSOLE_NAV: ConsoleNavItem[] = [
  { href: ROUTES.SELLER_HOME, label: 'فروشگاه و کاتالوگ کالا' },
  { href: `${ROUTES.SELLER_HOME}/orders`, label: 'میز سفارش و تحویل امانی' },
  { href: `${ROUTES.SELLER_HOME}/finance`, label: 'دفترکل امانی و قرارداد' },
];

