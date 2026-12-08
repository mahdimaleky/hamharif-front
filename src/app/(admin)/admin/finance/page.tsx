import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AdminFinanceView } from '@/components/features/admin/AdminFinanceView';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { buildPrivateMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPrivateMetadata('کنسول مدیریت — تسویه و کاتالوگ');

export default function AdminFinancePage() {
  return (
    <Suspense fallback={<CardListSkeleton count={4} />}>
      <AdminFinanceView />
    </Suspense>
  );
}

