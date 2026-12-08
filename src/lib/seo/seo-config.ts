import type { Metadata } from 'next';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://hamharif.ir';

export const SEO_DEFAULTS = {
  siteName: 'هم‌حریف | HAMHARIF',
  shortName: 'هم‌حریف',
  defaultTitle: 'هم‌حریف | پلتفرم رزرو، رقابت و جامعه گیمینگ و ورزش',
  titleTemplate: '%s | هم‌حریف',
  defaultDescription:
    'هم‌بازی پیدا کن، سانس گیم‌نت و ورزش رزرو کن، در مسابقات و تورنمنت‌های رسمی رقابت کن و از فروشگاه امانی هم‌حریف خرید امن داشته باش.',
  locale: 'fa_IR',
  themeColor: '#090B18',
  keywords: [
    'هم‌حریف',
    'HAMHARIF',
    'رزرو گیم‌نت',
    'رزرو سانس ورزشی',
    'مسابقه آنلاین',
    'تورنمنت گیمینگ',
    'لابی دنگی',
    'فروشگاه گیمینگ',
  ],
} as const;

export const DEFAULT_NOINDEX_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export const DEFAULT_INDEX_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
  },
};

