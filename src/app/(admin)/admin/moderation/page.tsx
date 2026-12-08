import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AdminModerationView } from '@/components/features/admin/AdminModerationView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('کنسول مدیریت — ممیزی و داوری');

export default function AdminModerationPage() {
  return (
    <Suspense fallback={<CardListSkeleton count={4} />}>
      <AdminModerationView />
    </Suspense>
  );
}

