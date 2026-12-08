import type { Metadata } from 'next';

import { VenueRegisterView } from '@/components/features/venues/VenueRegisterView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'ثبت درخواست همکاری همکاران (مجموعه و فروشگاه) در هم‌حریف',
  description:
    'ثبت‌نام گیم‌نت‌ها، آرناها و مجموعه‌های ورزشی و همچنین فروشگاه‌های تجهیزات و کالاهای گیمینگ برای عضویت در شبکه هم‌حریف.',
  path: '/venues/register',
});

export default function VenueRegisterPage() {
  return <VenueRegisterView />;
}

