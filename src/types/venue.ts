// ============================================================================
// HAMHARIF (هم‌حریف) — Domain 3: Venues, Resources, Amenities, Reviews & Contracts
// ============================================================================

import type { SeoMetadata } from './common';
import type {
  AttachmentTypeEnum,
  DayOfWeekEnum,
  EquipmentTypeEnum,
  GameCategoryEnum,
  GameGenreEnum,
  OperatorRoleEnum,
  RegistrationRequestStatusEnum,
  RegistrationTypeEnum,
  ResourceStatusEnum,
  ReviewStatusEnum,
  SocialPlatformEnum,
  StoreCategoryEnum,
  VenueCategoryEnum,
  VenueContractStatusEnum,
  VenueStatusEnum,
} from './enums';

export interface VenueFilter {
  name?: string;
  provinceId?: string;
  cityId?: string;
  districtId?: string;
  metroStationId?: string;
  closeToMetro?: boolean;
  amenityCode?: string;
  amenityCodes?: string[];
  equipmentType?: EquipmentTypeEnum;
  minCapacity?: number;
  status?: VenueStatusEnum;
  isFamilyApproved?: boolean;
  minRating?: number;
  gameId?: string;
  search?: string;
  latitude?: number;
  longitude?: number;
  maxDistanceKm?: number;
  happyHourActive?: boolean;
}

export interface CreateVenueRequest {
  name: string;
  category?: VenueCategoryEnum;
  description?: string;
  phoneNumbers: string[];
  socialLinks?: Partial<Record<SocialPlatformEnum, string>>;
  cityId: string;
  districtId?: string;
  metroStationId?: string;
  nearestBusStation?: string;
  address: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  openingTime?: string; // LocalTime HH:mm:ss
  closingTime?: string; // LocalTime HH:mm:ss
  slotDurationMinutes?: number;
  amenities?: string[];
  rules?: string;
  happyHourEnabled?: boolean;
  happyHourStartTime?: string;
  happyHourEndTime?: string;
  happyHourDiscountPercent?: number;
  happyHourDays?: DayOfWeekEnum[];
}

export type UpdateVenueRequest = Partial<CreateVenueRequest>;

export interface CreateVenueResourceRequest {
  resourceNumber: string;
  name: string;
  equipmentType: EquipmentTypeEnum;
  totalUnits?: number;
  activeUnits?: number;
  bookableUnits?: number;
  minCapacity: number;
  maxCapacity: number;
  slotDurationMinutes?: number;
  baseHourlyRateIrr: number;
  specs?: string;
  description?: string;
  status?: ResourceStatusEnum;
}

export type UpdateVenueResourceRequest = Partial<Omit<CreateVenueResourceRequest, 'resourceNumber'>>;

export interface AddVenueGameRequest {
  resourceId: string;
  gameId: string;
  customHourlyRateIrr?: number;
}

export interface AssignOperatorRequest {
  userId: string;
  role: OperatorRoleEnum;
}

export interface FamilyCertificationRequest {
  isFamilyApproved: boolean;
}

export interface HappyHourConfigRequest {
  isEnabled: boolean;
  startTime?: string;
  endTime?: string;
  discountPercentage?: number;
  applicableDays?: DayOfWeekEnum[];
}

export interface CreatePartnerRegistrationRequest {
  requestType: RegistrationTypeEnum;
  businessName: string;
  applicantName: string;
  applicantMobile: string;
  cityId: string;
  districtId?: string;
  address: string;
  phoneNumbers: string[];
  description?: string;
  venueCategory?: VenueCategoryEnum;
  estimatedResourcesCount?: number;
  storeCategory?: StoreCategoryEnum;
  email?: string;
  websiteUrl?: string;
  linkedVenueId?: string;
}

export interface PartnerRegistrationFilter {
  requestType?: RegistrationTypeEnum;
  status?: RegistrationRequestStatusEnum;
  cityId?: string;
  search?: string;
}

export interface RejectPartnerRegistrationRequest {
  reason: string;
}

export interface CreateVenueReviewRequest {
  bookingId?: string;
  ratingEquipment: number;
  ratingCleanliness: number;
  ratingStaff: number;
  ratingSportsmanship?: number;
  comment?: string;
  isAnonymous?: boolean;
}

export interface ReplyVenueReviewRequest {
  replyComment: string;
}

export interface CreateVenueContractRequest {
  venueId: string;
  shebaNumber: string;
  accountOwnerName: string;
  bankName?: string;
  commissionRate: number;
  taxRate?: number;
  holdingPeriodDays?: number;
  minimumWithdrawalIrr?: number;
  notes?: string;
}

export interface CreateVenueContractVersionRequest {
  commissionRate: number;
  taxRate?: number;
  holdingPeriodDays?: number;
  minimumWithdrawalIrr?: number;
  effectiveFrom?: string;
  signedContractAttachmentId?: string;
  notes?: string;
}

export interface UpdateBankDetailsRequest {
  shebaNumber: string;
  accountNumber?: string;
  cardNumber?: string;
  accountOwnerName: string;
  bankName?: string;
  signedContractAttachmentId?: string;
  notes?: string;
}

export interface VenueAmenityResponse {
  code: string;
  nameFa: string;
  nameEn: string;
  icon: string;
}

export interface VenueCategoryResponse {
  category: string;
  displayNameFa: string;
  allowedEquipmentTypes: EquipmentTypeEnum[];
}

export interface AvailableSlotResponse {
  startTime: string;
  endTime: string;
  totalCapacity: number;
  availableCapacity: number;
  hourlyRateIrr: number;
  isHappyHour: boolean;
  discountPercentage: number;
  finalHourlyRateIrr: number;
}

export interface HappyHourConfigResponse {
  venueId: string;
  isEnabled: boolean;
  startTime?: string;
  endTime?: string;
  discountPercentage?: number;
  applicableDays?: DayOfWeekEnum[];
  isCurrentlyActive: boolean;
}

export interface VenueGameResponse {
  id: string;
  venueId: string;
  resourceId: string;
  resourceNumber: string;
  resourceName: string;
  gameId: string;
  gameTitle: string;
  gameTitleFa?: string;
  category: GameCategoryEnum;
  genre: GameGenreEnum;
  customHourlyRateIrr?: number;
}

export interface VenueResourceResponse {
  id: string;
  venueId: string;
  resourceNumber: string;
  name: string;
  equipmentType: EquipmentTypeEnum;
  totalUnits: number;
  activeUnits: number;
  bookableUnits: number;
  effectiveBookableUnits: number;
  minCapacity: number;
  maxCapacity: number;
  slotDurationMinutes?: number;
  baseHourlyRateIrr: number;
  specs?: string;
  description?: string;
  status: ResourceStatusEnum;
  games: VenueGameResponse[];
}

export interface VenueResponse {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: VenueCategoryEnum;
  description?: string;
  phoneNumbers: string[];
  socialLinks: Partial<Record<SocialPlatformEnum, string>>;
  provinceId?: string;
  provinceName?: string;
  cityId: string;
  cityName?: string;
  districtId?: string;
  districtName?: string;
  metroStationId?: string;
  metroStationName?: string;
  nearestBusStation?: string;
  primaryAttachmentUrl?: string;
  address: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  isFamilyApproved: boolean;
  performanceScore?: number;
  status: VenueStatusEnum;
  openingTime?: string;
  closingTime?: string;
  slotDurationMinutes?: number;
  rules?: string;
  happyHourEnabled?: boolean;
  happyHourStartTime?: string;
  happyHourEndTime?: string;
  happyHourDiscountPercent?: number;
  happyHourDays: DayOfWeekEnum[];
  ratingAverage?: number;
  totalReviews?: number;
  createdAt: string;
  updatedAt: string;
  amenities: VenueAmenityResponse[];
  attachments: Partial<Record<AttachmentTypeEnum, string[]>>;
  resources: VenueResourceResponse[];
  seo?: SeoMetadata;
}

export interface VenueSummaryResponse {
  id: string;
  name: string;
  slug: string;
  category: VenueCategoryEnum;
  provinceId?: string;
  provinceName?: string;
  cityId: string;
  cityName?: string;
  districtId?: string;
  districtName?: string;
  metroStationId?: string;
  metroStationName?: string;
  nearestBusStation?: string;
  address: string;
  phoneNumbers: string[];
  primaryAttachmentUrl?: string;
  latitude?: number;
  longitude?: number;
  isFamilyApproved: boolean;
  ratingAverage?: number;
  totalReviews?: number;
  status: VenueStatusEnum;
  minHourlyRateIrr?: number;
  totalResourcesCount?: number;
  activeResourcesCount?: number;
  distanceKm?: number;
  happyHourEnabled?: boolean;
  happyHourDiscountPercent?: number;
  slotDurationMinutes?: number;
  amenityCodes: string[];
}

export interface VenueOperatorResponse {
  id: string;
  venueId: string;
  userId: string;
  role: OperatorRoleEnum;
  isActive: boolean;
}

export interface VenueFloorGridResponse {
  venueId: string;
  venueName: string;
  totalResourcesCount: number;
  activeResourcesCount: number;
  maintenanceResourcesCount: number;
  totalUnitsCount: number;
  activeUnitsCount: number;
  bookableUnitsCount: number;
  maintenanceUnitsCount: number;
  operationalReadinessPercentage: number;
  resources: VenueResourceResponse[];
}

export interface VenueReviewResponse {
  id: string;
  venueId: string;
  userId: string;
  bookingId?: string;
  ratingEquipment: number;
  ratingCleanliness: number;
  ratingStaff: number;
  ratingSportsmanship?: number;
  overallRating: number;
  comment?: string;
  isAnonymous?: boolean;
  status: ReviewStatusEnum;
  venueReply?: string;
  venueRepliedAt?: string;
  createdAt: string;
}

export interface PartnerRegistrationResponse {
  id: string;
  requestType: RegistrationTypeEnum;
  businessName: string;
  applicantName: string;
  applicantMobile: string;
  cityId: string;
  cityName?: string;
  districtId?: string;
  districtName?: string;
  address: string;
  phoneNumbers: string[];
  description?: string;
  venueCategory?: VenueCategoryEnum;
  estimatedResourcesCount?: number;
  createdVenueId?: string;
  storeCategory?: StoreCategoryEnum;
  email?: string;
  websiteUrl?: string;
  linkedVenueId?: string;
  createdStoreId?: string;
  status: RegistrationRequestStatusEnum;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VenueContractResponse {
  id: string;
  venueId: string;
  venueName: string;
  shebaNumber: string;
  accountOwnerName: string;
  bankName?: string;
  status: VenueContractStatusEnum;
  notes?: string;
  currentVersionNumber: number;
  currentCommissionRate: number;
  currentTaxRate?: number;
  currentHoldingPeriodDays?: number;
  currentMinimumWithdrawalIrr?: number;
  createdAt: string;
}

export interface VenueContractVersionResponse {
  id: string;
  contractId: string;
  versionNumber: number;
  commissionRate: number;
  taxRate?: number;
  holdingPeriodDays?: number;
  minimumWithdrawalIrr?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  shebaNumber: string;
  accountNumber?: string;
  cardNumber?: string;
  accountOwnerName: string;
  bankName?: string;
  isVerified: boolean;
  verifiedAt?: string;
  verifiedByUserId?: string;
  signedContractAttachmentId?: string;
  signedContractUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface VenueChampionDto {
  id: string;
  venueId: string;
  venueName: string;
  gameId: string;
  gameTitle: string;
  playerId: string;
  teamId?: string;
  crownedAt: string;
  dethronedAt?: string;
  dethronedByMatchId?: string;
  successfulDefenses?: number;
  isActive: boolean;
}

