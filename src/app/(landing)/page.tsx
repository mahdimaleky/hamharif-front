import type { Metadata } from 'next';

import { LandingView } from '@/components/features/landing/LandingView';
import { JsonLd } from '@/components/shared/JsonLd';
import {
  buildPublicMetadata,
  buildWebsiteJsonLd,
  fetchBackendSeoMetadata,
  parseBackendJsonLd,
} from '@/lib/seo';
import { cmsService, venueService } from '@/services';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchBackendSeoMetadata('/seo/landing', 300);
  return buildPublicMetadata({
    path: '/',
    seo,
  });
}

export default async function LandingPage() {
  const [landingData, venuesPage, seo] = await Promise.all([
    cmsService.getLandingPage(),
    venueService.listVenues({ page: 0, size: 2 }),
    fetchBackendSeoMetadata('/seo/landing', 300),
  ]);

  const jsonLdData =
    parseBackendJsonLd(seo?.jsonLd ?? landingData?.seo?.jsonLd) ?? buildWebsiteJsonLd();

  return (
    <>
      <JsonLd data={jsonLdData} />
      <LandingView initialLanding={landingData} initialVenues={venuesPage} />
    </>
  );
}
