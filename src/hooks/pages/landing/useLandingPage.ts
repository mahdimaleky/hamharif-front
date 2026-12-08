'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import { useLandingPageQuery } from '@/hooks/queries/useAuthQueries';
import { useVenuesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { cmsService } from '@/services/cms.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type {
  AdBannerResponse,
  LandingPageResponse,
  PagedResponse,
  VenueSummaryResponse,
} from '@/types';

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingFeatureCard {
  title: string;
  description: string;
  imageUrl: string;
  href: string;
}

export interface LandingVenueCard {
  id: string;
  name: string;
  slug: string;
  href: string;
  subtitle: string;
  imageUrl: string;
  isFamilyApproved: boolean;
}

const DEFAULT_FEATURES: LandingFeatureCard[] = [
  {
    title: 'رزرو و لابی دنگی',
    description: 'سانس شخصی یا بازی اشتراکی؛ سهم هر نفر روشن است.',
    imageUrl: '/images/venue-gaming.png',
    href: ROUTES.VENUES,
  },
  {
    title: 'مسابقه و تورنمنت',
    description: 'از رقابت دوستانه تا جدول قهرمانی رسمی.',
    imageUrl: '/images/trophy-compete.png',
    href: ROUTES.COMPETE,
  },
  {
    title: 'فروشگاه امن',
    description: 'تجهیزات و دارایی بازی با محافظت وجه.',
    imageUrl: '/images/shop-gear.png',
    href: ROUTES.SHOP,
  },
];

const DEFAULT_VENUES: LandingVenueCard[] = [
  {
    id: 'featured-nexus',
    name: 'نکسوس گیم‌لانژ',
    slug: 'nexus-gaming-lounge',
    href: ROUTES.VENUES,
    subtitle: 'تهران • صادقیه • خانواده ✓',
    imageUrl: '/images/venue-gaming.png',
    isFamilyApproved: true,
  },
  {
    id: 'featured-aria',
    name: 'فوتسال آریا',
    slug: 'aria-futsal',
    href: ROUTES.VENUES,
    subtitle: 'تهران • شهرک غرب • ۱۰ نفره',
    imageUrl: '/images/venue-futsal.png',
    isFamilyApproved: false,
  },
];

const DEFAULT_FAQS: LandingFaqItem[] = [
  {
    question: 'تفاوت مسابقه رسمی و دوستانه چیست؟',
    answer:
      'مسابقات رسمی در مجموعه‌های حضوری با نظارت داور برگزار می‌شوند و امتیاز رسمی ELO و عناوین قهرمانی را تغییر می‌دهند؛ مسابقات آنلاین دوستانه بر پایه امتیاز کژوال و پاداش موبایلی ثبت می‌شوند.',
  },
  {
    question: 'اگر لابی تکمیل نشود، پولم برمی‌گردد؟',
    answer:
      'بله؛ اگر ظرفیت لابی دنگی تا مهلت مقرر تکمیل نشود یا پیش از مهلت ۲ ساعته از لابی خارج شوید، سهم پرداختی به صورت کامل و خودکار به کیف پول شما بازمی‌گردد.',
  },
  {
    question: 'خرید امن و مهلت تست چگونه کار می‌کند؟',
    answer:
      'وجه خرید شما تا ۴۸ ساعت پس از تحویل کالا نزد هم‌حریف در حالت امانی محفوظ می‌ماند. پس از تأیید تحویل توسط شما وجه به فروشنده آزاد شده و کالا در کلکسیون تأییدشده ثبت می‌شود.',
  },
];

const DEFAULT_STEPS = [
  { num: '۰۱', text: 'بازی و مجموعه را انتخاب کن' },
  { num: '۰۲', text: 'سانس یا حریفت را پیدا کن' },
  { num: '۰۳', text: 'وارد شو، بازی کن و امتیاز بگیر' },
] as const;

export function useLandingPage(options?: {
  initialLanding?: LandingPageResponse | null;
  initialVenues?: PagedResponse<VenueSummaryResponse>;
}) {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const landingQuery = useLandingPageQuery();
  const venuesQuery = useVenuesQuery({ page: 0, size: 2 });

  const landingData = landingQuery.data ?? options?.initialLanding ?? null;
  const activeHeroBanner: AdBannerResponse | null = useMemo(
    () => landingData?.heroBanners?.find((b) => b.active) ?? null,
    [landingData],
  );

  // Track CMS banner impression once on mount if a dynamic hero banner is active
  useEffect(() => {
    if (activeHeroBanner?.id) {
      void cmsService.trackAdImpression(activeHeroBanner.id);
    }
  }, [activeHeroBanner?.id]);

  const featureCards: LandingFeatureCard[] = useMemo(() => {
    const cmsSection = landingData?.sections?.find(
      (s) => s.active && s.sectionType === 'FEATURE_CARDS',
    );
    const cards = cmsSection?.contentPayload?.cards;
    if (cards && cards.length > 0) {
      return cards.map((card, index) => ({
        title: card.title,
        description: card.description,
        imageUrl: card.imageUrl || DEFAULT_FEATURES[index % DEFAULT_FEATURES.length]!.imageUrl,
        href: card.linkUrl || ROUTES.VENUES,
      }));
    }
    return DEFAULT_FEATURES;
  }, [landingData]);

  const statsItems = useMemo(() => {
    const cmsSection = landingData?.sections?.find(
      (s) => s.active && s.sectionType === 'STATS_COUNTER',
    );
    return cmsSection?.contentPayload?.stats ?? [];
  }, [landingData]);

  const faqs: LandingFaqItem[] = useMemo(() => {
    const cmsSection = landingData?.sections?.find(
      (s) => s.active && s.sectionType === 'FAQ',
    );
    const cmsFaqs = cmsSection?.contentPayload?.faqs;
    if (cmsFaqs && cmsFaqs.length > 0) {
      return [...cmsFaqs]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((item) => ({ question: item.question, answer: item.answer }));
    }
    return DEFAULT_FAQS;
  }, [landingData]);

  const featuredVenues: LandingVenueCard[] = useMemo(() => {
    const liveVenues = venuesQuery.data?.content ?? options?.initialVenues?.content ?? [];
    if (liveVenues.length > 0) {
      return liveVenues.slice(0, 2).map((venue, index) => ({
        id: venue.id,
        name: venue.name,
        slug: venue.slug,
        href: ROUTES.VENUE_DETAIL(venue.id),
        subtitle: [
          venue.cityName,
          venue.districtName,
          venue.isFamilyApproved ? 'خانواده ✓' : null,
        ]
          .filter(Boolean)
          .join(' • '),
        imageUrl:
          venue.primaryAttachmentUrl ||
          (index === 0 ? '/images/venue-gaming.png' : '/images/venue-futsal.png'),
        isFamilyApproved: venue.isFamilyApproved,
      }));
    }
    return DEFAULT_VENUES;
  }, [venuesQuery.data, options?.initialVenues]);

  const toggleFaq = useCallback((index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  }, []);

  const handleHeroBannerClick = useCallback(() => {
    if (activeHeroBanner?.id) {
      void cmsService.trackAdClick(activeHeroBanner.id);
    }
  }, [activeHeroBanner]);

  return {
    primaryCtaHref: accessToken ? ROUTES.PLAYER_HOME : ROUTES.LOGIN,
    activeHeroBanner,
    featureCards,
    statsItems,
    featuredVenues,
    steps: DEFAULT_STEPS,
    faqs,
    openFaqIndex,
    toggleFaq,
    handleHeroBannerClick,
  };
}
