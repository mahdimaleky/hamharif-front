import type { Metadata, Viewport } from 'next';
import { Vazirmatn } from 'next/font/google';
import type { ReactNode } from 'react';

import { SEO_DEFAULTS, SITE_URL } from '@/lib/seo';
import { AppProviders } from '@/providers';

import './globals.css';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-vazirmatn',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO_DEFAULTS.defaultTitle,
    template: SEO_DEFAULTS.titleTemplate,
  },
  description: SEO_DEFAULTS.defaultDescription,
  applicationName: SEO_DEFAULTS.shortName,
  keywords: [...SEO_DEFAULTS.keywords],
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: SEO_DEFAULTS.shortName,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#090B18',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} dark`}>
      <body className="min-h-dvh bg-hh-bg font-sans text-hh-text antialiased selection:bg-hh-purple/30 selection:text-hh-text">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

