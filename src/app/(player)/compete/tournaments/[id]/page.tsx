import type { Metadata } from 'next';

import { TournamentDetailView } from '@/components/features/compete/TournamentDetailView';
import { JsonLd } from '@/components/shared/JsonLd';
import {
  buildPublicMetadata,
  fetchBackendSeoMetadata,
  parseBackendJsonLd,
} from '@/lib/seo';
import { tournamentService } from '@/services';
import type { TournamentResponse } from '@/types';

async function loadTournamentSafe(id: string): Promise<TournamentResponse | null> {
  try {
    return await tournamentService.getTournamentById(id);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const tournament = await loadTournamentSafe(id);
  const seo = tournament?.slug
    ? await fetchBackendSeoMetadata(`/seo/tournaments/${tournament.slug}`, 300)
    : null;

  return buildPublicMetadata({
    title: tournament?.title || 'تورنمنت و براکت زنده',
    description: tournament?.description || undefined,
    path: `/compete/tournaments/${id}`,
    seo: seo ?? tournament?.seo,
    ogImageUrl: tournament?.bannerUrl,
  });
}

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [tournament, bracket] = await Promise.all([
    loadTournamentSafe(id),
    tournamentService.getBracket(id),
  ]);
  const seo = tournament?.slug
    ? await fetchBackendSeoMetadata(`/seo/tournaments/${tournament.slug}`, 300)
    : null;

  const jsonLd = parseBackendJsonLd(seo?.jsonLd ?? tournament?.seo?.jsonLd);

  return (
    <>
      <JsonLd data={jsonLd} />
      <TournamentDetailView
        id={id}
        initialTournament={tournament}
        initialBracket={bracket}
      />
    </>
  );
}

