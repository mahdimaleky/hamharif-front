import type { Metadata } from 'next';

import { OperatorChatView } from '@/components/features/operator/OperatorChatView';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('پنل اپراتور — پیام‌های مشتریان');

export default function OperatorChatPage() {
  return <OperatorChatView />;
}

