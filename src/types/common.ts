// ============================================================================
// HAMHARIF (هم‌حریف) — Core Envelopes, Pagination, Attachments, Geo, Game & SEO
// Derived strictly from ../docs/FRONTEND_API_CONTRACT.md Section 2.2
// ============================================================================

import type {
  AdPlacementEnum,
  AdCampaignStatusEnum,
  AttachmentStatusEnum,
  AttachmentTypeEnum,
  ConfigCategoryEnum,
  ConfigValueTypeEnum,
  EntityTypeEnum,
  FileAccessLevelEnum,
  GameCategoryEnum,
  GameGenreEnum,
  LandingSectionTypeEnum,
} from './enums';

// ================= STANDARD API ENVELOPES & PAGINATION =================
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  traceId?: string;
  timestamp: string; // ISO-8601 UTC Instant
}

export interface PagedResponse<T> {
  content: T[];
  pageNumber: number; // 0-based
  pageSize: number; // 1..100 (default 20)
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  hasNext: boolean;
}

/**
 * Spring Data Page<T> returned by 9 specific backend endpoints.
 * Normalized into PagedResponse<T> by the api-client pagination adapter.
 */
export interface SpringPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  numberOfElements?: number;
  empty?: boolean;
  pageable?: {
    pageNumber?: number;
    pageSize?: number;
    offset?: number;
  };
}

export interface CursorPageResponse<T> {
  items: T[];
  nextCursor?: string; // ISO-8601 Instant
  hasMore: boolean;
}

export interface PageableParams {
  page?: number; // 0-based
  size?: number; // 1..100
  sort?: string | string[]; // e.g. 'createdAt,desc'
}

export interface ValidationErrorItem {
  field: string;
  rejectedValue: unknown;
  message: string;
}

export interface ErrorResponse {
  success: false;
  errorCode: string;
  message: string;
  validationErrors?: ValidationErrorItem[];
  path: string;
  status: number;
  timestamp: string; // ISO-8601 UTC Instant
}

// ================= UNIVERSAL ATTACHMENTS =================
export interface AttachmentResponse {
  id: string; // UUID
  entityType?: EntityTypeEnum;
  entityId?: string; // UUID
  attachmentType: AttachmentTypeEnum;
  originalFileName: string;
  fileSize: number; // bytes
  contentType: string;
  caption?: string;
  displayOrder: number;
  isPrimary: boolean;
  accessLevel: FileAccessLevelEnum;
  status: AttachmentStatusEnum;
  url: string; // Static CDN URL (PUBLIC) or 60m presigned URL (PRIVATE)
  createdAt: string; // ISO-8601 UTC Instant
}

// ================= GEOGRAPHIC REFERENCE =================
export interface ProvinceResponse {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

export interface CityResponse {
  id: string;
  provinceId: string;
  name: string;
  code: string;
  active: boolean;
}

export interface DistrictResponse {
  id: string;
  cityId: string;
  name: string;
  code: string;
  active: boolean;
}

export interface MetroStationResponse {
  id: string;
  cityId: string;
  name: string;
  lineName: string;
  lineCode: string;
  latitude?: number;
  longitude?: number;
  active: boolean;
}

// ================= GAME CATALOG =================
export interface CreateGameRequest {
  title: string;
  titleFa?: string;
  category?: GameCategoryEnum;
  genre: GameGenreEnum;
  coverAttachmentId?: string;
  minAgeRating?: number;
}

export interface GameDto {
  id: string;
  title: string;
  titleFa?: string;
  category: GameCategoryEnum;
  genre: GameGenreEnum;
  coverAttachmentId?: string;
  minAgeRating?: number;
  isActive: boolean;
}

export interface GameResponse {
  id: string;
  title: string;
  titleFa?: string;
  category: GameCategoryEnum;
  genre: GameGenreEnum;
  coverAttachmentId?: string;
  coverAttachmentUrl?: string;
  minAgeRating?: number;
  isActive: boolean;
}

// ================= RUNTIME BUSINESS CONFIG =================
export interface UpdateBusinessConfigRequest {
  configValue: string;
  description?: string;
}

export interface BusinessConfigResponse {
  id: string;
  configKey: string;
  configValue: string;
  valueType: ConfigValueTypeEnum;
  category: ConfigCategoryEnum;
  description?: string;
  public: boolean;
  updatedAt: string; // ISO-8601 UTC Instant
}

// ================= SEO & NESTED JSONB POJOS =================
export interface SeoMetadata {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl?: string;
  ogType: string;
  keywords?: string[];
  robotsDirective: string;
  jsonLd?: string;
}

export interface PrivacySettings {
  showMatchHistory: boolean;
  showDevices: boolean;
  showGamingAccounts: boolean;
  allowTeamInvites: boolean;
  allowMatchInvites: boolean;
}

export interface PlanFeatures {
  maxPostsPerMonth: number;
  maxOnlineMatchesPerDay: number;
  maxMonthlyMatches: number;
  maxActiveResources: number;
  canHostTournaments: boolean;
  featuredInSearch: boolean;
  commissionDiscountPercent: number;
  badgeEnabled: boolean;
  vipSupport: boolean;
  monthlyFreeRaffles: number;
  advancedAnalytics: boolean;
  verifiedBadge: boolean;
}

export interface SubscriptionUsageStats {
  postsThisMonth: number;
  onlineMatchesToday: number;
  activeResourcesCount: number;
  activeBookingsCount: number;
  lastQuotaResetDate?: string; // LocalDate YYYY-MM-DD
}

export interface AdTargetingRules {
  cityIds?: string[];
  gameIds?: string[];
  targetUserRoles?: string[];
}

export interface LandingSectionPayload {
  cards?: Array<{
    title: string;
    description: string;
    icon?: string;
    linkUrl?: string;
    badge?: string;
    imageAttachmentId?: string;
    imageUrl?: string;
  }>;
  faqs?: Array<{
    question: string;
    answer: string;
    displayOrder: number;
  }>;
  stats?: Array<{
    label: string;
    value: string;
    prefix?: string;
    suffix?: string;
  }>;
  ctaButtons?: Array<{
    label: string;
    targetUrl: string;
    variant: string;
  }>;
  extra?: Record<string, unknown>;
}

export interface TournamentBracketMetadata {
  totalRounds: number;
  totalNodes: number;
  bracketSize: number;
  roundNames: string[];
}

// ================= CMS & ADS =================
export interface AdBannerResponse {
  id: string;
  campaignId: string;
  sponsorName: string;
  placement: AdPlacementEnum;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  targetUrl?: string;
  displayOrder: number;
  active: boolean;
  targetingRules?: AdTargetingRules;
  impressionCount: number;
  clickCount: number;
  imageUrl?: string;
  attachments?: AttachmentResponse[];
  createdAt: string;
}

export interface AdCampaignResponse {
  id: string;
  sponsorName: string;
  contractNumber?: string;
  contactInfo?: string;
  paidAmountIrr?: number;
  startsAt: string;
  endsAt: string;
  status: AdCampaignStatusEnum;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LandingSectionResponse {
  id: string;
  sectionKey: string;
  sectionType: LandingSectionTypeEnum;
  title?: string;
  subtitle?: string;
  displayOrder: number;
  active: boolean;
  contentPayload?: LandingSectionPayload;
  attachments?: AttachmentResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface LandingPageResponse {
  sections: LandingSectionResponse[];
  heroBanners: AdBannerResponse[];
  seo?: SeoMetadata;
}

