import type { Metadata } from 'next';
import { Suspense } from 'react';

import { LoginView } from '@/components/features/auth/LoginView';
import { HomeSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'ورود و ثبت‌نام',
  'ورود با کد یک‌بارمصرف پیامکی، رمز عبور یا حساب Gmail به هم‌حریف.',
);

export default function LoginPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <LoginView />
    </Suspense>
  );
}

