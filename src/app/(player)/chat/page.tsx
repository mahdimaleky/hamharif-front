import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChatView } from '@/components/features/chat/ChatView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('گفتگوهای زنده و اتاق مسابقه');

export default function ChatPage() {
  return (
    <Suspense fallback={<CardListSkeleton />}>
      <ChatView />
    </Suspense>
  );
}
