import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AdminOverviewView } from '@/components/features/admin/AdminOverviewView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('کنسول مدیریت — نمای عملیات و مجموعه‌ها');

export default function AdminHomePage() {
  return (
    <Suspense fallback={<CardListSkeleton count={4} />}>
      <AdminOverviewView />
    </Suspense>
  );
}

