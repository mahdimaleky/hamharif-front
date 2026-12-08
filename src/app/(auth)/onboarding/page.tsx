import type { Metadata } from 'next';

import { OnboardingView } from '@/components/features/auth/OnboardingView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'ساخت هویت بازیکن',
  'تکمیل اطلاعات هویتی، تاریخ تولد، آواتار و بازی‌های مورد علاقه در هم‌حریف.',
);

export default function OnboardingPage() {
  return <OnboardingView />;
}

