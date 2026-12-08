import type { Metadata } from 'next';

import { MyGamesView } from '@/components/features/player/MyGamesView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata(
  'بازی‌ها و تجهیزات من',
  'مدیریت بازی‌ها، اکانت‌های پلتفرم و ادعای رتبه در هم‌حریف.',
);

export default function MyGamesPage() {
  return <MyGamesView />;
}

