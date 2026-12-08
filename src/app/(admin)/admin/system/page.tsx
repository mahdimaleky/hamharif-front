import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AdminSystemView } from '@/components/features/admin/AdminSystemView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('کنسول مدیریت — پشتیبانی، محتوا و سئو');

export default function AdminSystemPage() {
  return (
    <Suspense fallback={<CardListSkeleton count={4} />}>
      <AdminSystemView />
    </Suspense>
  );
}

