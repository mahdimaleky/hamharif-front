// ============================================================================
// HAMHARIF (هم‌حریف) — Domains 14, 15, 18, 19 & 20: Guardian, Social, Support & Admin CMS
// ============================================================================

import type { AdTargetingRules, AttachmentResponse, LandingSectionPayload } from './common';
import type {
  AdCampaignStatusEnum,
  AdPlacementEnum,
  AuthorTypeEnum,
  ConsentStatusEnum,
  GuardianApprovalStatusEnum,
  LandingSectionTypeEnum,
  LinkedDomainTypeEnum,
  PostStatusEnum,
  RelationshipTypeEnum,
  TicketCategoryEnum,
  TicketPriorityEnum,
  TicketReferenceTypeEnum,
  TicketSenderTypeEnum,
  TicketStatusEnum,
  UserRoleEnum,
} from './enums';

// ================= GUARDIAN & FAMILY SAFETY =================
export interface LinkMinorRequest {
  minorMobileOrUsername: string;
  relationshipType: RelationshipTypeEnum;
}

export interface VerifyConsentRequest {
  relationshipId: string;
  otpCode: string;
}

export interface UpdateSafetyControlsRequest {
  weeklySpendingCapIrr?: number;
  weeklyPlayTimeMinutesLimit?: number;
  restrictToFamilyApprovedVenues?: boolean;
  requireGuardianBookingApproval?: boolean;
  realTimeSmsAlertsEnabled?: boolean;
}

export interface BookingApprovalDecisionRequest {
  approved: boolean;
  rejectionReason?: string;
}

export interface ReviewKycRequest {
  approved: boolean;
  rejectionReason?: string;
}

export interface GuardianRelationshipResponse {
  id: string;
  guardianUserId: string;
  guardianDisplayName: string;
  minorUserId: string;
  minorDisplayName: string;
  minorUsername: string;
  minorAge?: number;
  relationshipType: RelationshipTypeEnum;
  consentStatus: ConsentStatusEnum;
  consentVerifiedAt?: string;
  hasPendingKycDocument: boolean;
  kycAuditHash?: string;
  kycReviewedAt?: string;
  kycRejectionReason?: string;
  weeklySpendingCapIrr?: number;
  weeklyPlayTimeMinutesLimit?: number;
  restrictToFamilyApprovedVenues?: boolean;
  requireGuardianBookingApproval?: boolean;
  realTimeSmsAlertsEnabled?: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface MinorSafetySettingsResponse {
  relationshipId: string;
  minorUserId: string;
  weeklySpendingCapIrr?: number;
  weeklyPlayTimeMinutesLimit?: number;
  restrictToFamilyApprovedVenues?: boolean;
  requireGuardianBookingApproval?: boolean;
  realTimeSmsAlertsEnabled?: boolean;
}

export interface BookingApprovalResponse {
  approvalId: string;
  relationshipId: string;
  bookingId: string;
  bookingNumber: string;
  childDisplayName: string;
  venueName: string;
  resourceName: string;
  slotStart: string;
  slotEnd: string;
  payableAmountIrr: number;
  status: GuardianApprovalStatusEnum;
  requestedAt: string;
  expiresAt: string;
  rejectionReason?: string;
}

export interface ChildSummaryResponse {
  relationshipId: string;
  minorUserId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  age?: number;
  relationshipType: RelationshipTypeEnum;
  consentStatus: ConsentStatusEnum;
  supervisionMandatory: boolean;
}

export interface ChildCheckInHistoryItemResponse {
  bookingId: string;
  venueName: string;
  resourceName: string;
  familyApprovedVenue: boolean;
  physicalSport: boolean;
  checkedInAt: string;
  late: boolean;
}

export interface ChildPlaySummaryResponse {
  child: ChildSummaryResponse;
  digitalGamingHoursThisWeek: number;
  physicalSportsHoursThisWeek: number;
  totalPlayHoursThisWeek: number;
  playTimeLimitMinutes?: number;
  playTimeUtilizationPercent: number;
  totalSpendIrrThisWeek: number;
  spendingCapIrr?: number;
  budgetUtilizationPercent: number;
  pendingApprovalsCount: number;
  recentCheckIns: ChildCheckInHistoryItemResponse[];
}

export interface GuardianDashboardResponse {
  guardianUserId: string;
  children: ChildPlaySummaryResponse[];
}

export interface ChildDigestItemResponse {
  childDisplayName: string;
  digitalHours: number;
  physicalHours: number;
  balancedLifestyle: boolean;
  complianceStatus: 'HEALTHY' | 'WARNING_OVERPLAY' | 'WITHIN_LIMITS' | string;
  highlightMessage: string;
}

export interface HealthyPlayDigestResponse {
  guardianUserId: string;
  periodStartDate: string; // LocalDate YYYY-MM-DD
  periodEndDate: string; // LocalDate YYYY-MM-DD
  children: ChildDigestItemResponse[];
}

export interface KycReviewSummaryResponse {
  relationshipId: string;
  guardianUserId: string;
  guardianDisplayName: string;
  guardianMobile: string;
  minorUserId: string;
  minorDisplayName: string;
  minorMobile: string;
  minorAge?: number;
  relationshipType: RelationshipTypeEnum;
  consentStatus: ConsentStatusEnum;
  kycDocumentAttachmentId?: string;
  kycDocumentPresignedUrl?: string;
  submittedAt: string;
}

// ================= SOCIAL FEED =================
export interface CreatePostRequest {
  authorType: AuthorTypeEnum;
  authorVenueId?: string;
  content: string;
  linkedDomainType?: LinkedDomainTypeEnum;
  linkedDomainId?: string;
}

export interface CreateCommentRequest {
  authorType: AuthorTypeEnum;
  authorVenueId?: string;
  content: string;
}

export interface SocialPostResponse {
  id: string;
  authorType: AuthorTypeEnum;
  authorId: string;
  authorName: string;
  content: string;
  linkedDomainType: LinkedDomainTypeEnum;
  linkedDomainId?: string;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  isLikedByMe: boolean;
  status: PostStatusEnum;
  createdAt: string;
}

export interface PostCommentResponse {
  id: string;
  postId: string;
  authorType: AuthorTypeEnum;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

// ================= HELPDESK & SUPPORT TICKETS =================
export interface TicketFilter {
  status?: TicketStatusEnum;
  category?: TicketCategoryEnum;
  priority?: TicketPriorityEnum;
  requesterUserId?: string;
  assignedAdminId?: string;
  search?: string;
}

export interface CreateTicketRequest {
  subject: string;
  category: TicketCategoryEnum;
  priority?: TicketPriorityEnum;
  referenceType?: TicketReferenceTypeEnum;
  referenceId?: string;
  body: string;
  attachmentIds?: string[];
}

export interface ReplyTicketRequest {
  body: string;
  attachmentIds?: string[];
}

export interface RateTicketRequest {
  rating: number;
  feedback?: string;
}

export interface AssignTicketRequest {
  assignedAdminId: string;
}

export interface AdminReplyTicketRequest {
  body: string;
  internalNote: boolean;
  newStatus?: TicketStatusEnum;
  newPriority?: TicketPriorityEnum;
  attachmentIds?: string[];
}

export interface UpdateTicketStatusRequest {
  status?: TicketStatusEnum;
  priority?: TicketPriorityEnum;
}

export interface TicketMessageResponse {
  id: string;
  ticketId: string;
  senderUserId: string;
  senderDisplayName: string;
  senderType: TicketSenderTypeEnum;
  body: string;
  internalNote: boolean;
  createdAt: string;
  attachments?: AttachmentResponse[];
}

export interface TicketSummaryResponse {
  id: string;
  ticketNumber: string;
  requesterDisplayName: string;
  assignedAdminDisplayName?: string;
  category: TicketCategoryEnum;
  priority: TicketPriorityEnum;
  status: TicketStatusEnum;
  subject: string;
  slaDeadlineAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketResponse {
  id: string;
  ticketNumber: string;
  requesterUserId: string;
  requesterDisplayName: string;
  requesterRole: UserRoleEnum;
  assignedAdminId?: string;
  assignedAdminDisplayName?: string;
  category: TicketCategoryEnum;
  priority: TicketPriorityEnum;
  status: TicketStatusEnum;
  subject: string;
  referenceType?: TicketReferenceTypeEnum;
  referenceId?: string;
  slaDeadlineAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  satisfactionRating?: number;
  satisfactionFeedback?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessageResponse[];
}

// ================= ADMIN CMS & ADS =================
export interface CreateAdCampaignRequest {
  sponsorName: string;
  contractNumber?: string;
  contactInfo?: string;
  paidAmountIrr?: number;
  startsAt: string;
  endsAt: string;
  notes?: string;
}

export interface UpdateAdCampaignRequest {
  sponsorName?: string;
  contractNumber?: string;
  contactInfo?: string;
  paidAmountIrr?: number;
  startsAt?: string;
  endsAt?: string;
  status?: AdCampaignStatusEnum;
  notes?: string;
}

export interface CreateAdBannerRequest {
  campaignId: string;
  placement: AdPlacementEnum;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  targetUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
  targetingRules?: AdTargetingRules;
  attachmentId?: string;
}

export type UpdateAdBannerRequest = Partial<Omit<CreateAdBannerRequest, 'campaignId'>>;

export interface CreateLandingSectionRequest {
  sectionKey: string;
  sectionType: LandingSectionTypeEnum;
  title?: string;
  subtitle?: string;
  displayOrder?: number;
  isActive?: boolean;
  contentPayload?: LandingSectionPayload;
}

export type UpdateLandingSectionRequest = Partial<Omit<CreateLandingSectionRequest, 'sectionKey'>>;

export interface ReorderLandingSectionsRequest {
  sectionIdsInOrder: string[];
}

