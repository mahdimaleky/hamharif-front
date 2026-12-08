import type { Metadata } from 'next';

import { ProfilePassportView } from '@/components/features/player/ProfilePassportView';
import { JsonLd } from '@/components/shared/JsonLd';
import {
  buildPublicMetadata,
  fetchBackendSeoMetadata,
  parseBackendJsonLd,
} from '@/lib/seo';
import { playerService } from '@/services';
import type { PlayerPassportResponse } from '@/types';

async function loadPassportSafe(userId: string): Promise<PlayerPassportResponse | null> {
  try {
    return await playerService.getPlayerPassport(userId);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userId: string }>;
}): Promise<Metadata> {
  const { userId } = await params;
  const [seo, passport] = await Promise.all([
    fetchBackendSeoMetadata(`/seo/players/${userId}`, 300),
    loadPassportSafe(userId),
  ]);

  return buildPublicMetadata({
    title: passport?.displayName ? `پاسپورت ${passport.displayName}` : 'پاسپورت گیمر',
    path: `/profile/${userId}`,
    seo: seo ?? passport?.seo,
  });
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const [seo, passport] = await Promise.all([
    fetchBackendSeoMetadata(`/seo/players/${userId}`, 300),
    loadPassportSafe(userId),
  ]);

  const jsonLd = parseBackendJsonLd(seo?.jsonLd ?? passport?.seo?.jsonLd);

  return (
    <>
      <JsonLd data={jsonLd} />
      <ProfilePassportView userId={userId} initialPassport={passport} />
    </>
  );
}

