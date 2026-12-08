// ============================================================================
// HAMHARIF (هم‌حریف) — Domains 9 & 10: Spectator Events & Escrow Store
// ============================================================================

import type { SeoMetadata } from './common';
import type {
  DigitalProductCategoryEnum,
  EventCategoryEnum,
  EventStatusEnum,
  EventTicketStatusEnum,
  OrderDeliveryMethodEnum,
  OrderDisputeResolutionEnum,
  ProductStatusEnum,
  ProductTypeEnum,
  StoreCategoryEnum,
  StoreContractStatusEnum,
  StoreOrderStatusEnum,
  StoreStatusEnum,
} from './enums';

// ================= SPECTATOR EVENTS =================
export interface SpectatorEventFilter {
  venueId?: string;
  cityId?: string;
  gameId?: string;
  category?: EventCategoryEnum;
  status?: EventStatusEnum;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface EventPeerFilter {
  gameId?: string;
  maxEloDifference?: number;
  intent?: string;
  checkedInOnly?: boolean;
  limit?: number;
}

export interface CreateTicketTierRequest {
  name: string;
  description?: string;
  priceIrr: number;
  capacity: number;
  displayOrder?: number;
}

export interface CreateSpectatorEventRequest {
  title: string;
  description?: string;
  category: EventCategoryEnum;
  gameId?: string;
  matchId?: string;
  eventStartAt: string;
  eventEndAt: string;
  salesStartAt: string;
  salesEndAt: string;
  totalSpectatorCapacity: number;
  maxTicketsPerUser?: number;
  coverAttachmentId?: string;
  termsAndConditions?: string;
  tiers: CreateTicketTierRequest[];
}

export type UpdateSpectatorEventRequest = Partial<Omit<CreateSpectatorEventRequest, 'tiers'>>;

export interface UpdateTicketTierRequest {
  name?: string;
  description?: string;
  priceIrr?: number;
  capacity?: number;
  displayOrder?: number;
  isActive?: boolean;
}

export interface CancelEventRequest {
  cancellationReason: string;
}

export interface PurchaseTicketsRequest {
  tierId: string;
  quantity: number;
}

export interface SendPeerMeetupInviteRequest {
  targetUserId: string;
  message?: string;
  suggestedLocation?: string;
}

export interface ValidateGateQrRequest {
  qrPayload: string;
  venueId: string;
}

export interface EventTicketTierResponse {
  id: string;
  eventId: string;
  name: string;
  description?: string;
  priceIrr: number;
  capacity: number;
  soldCount: number;
  remainingCapacity: number;
  displayOrder: number;
  isActive: boolean;
}

export interface SpectatorEventSummaryResponse {
  id: string;
  venueId: string;
  venueName: string;
  cityName: string;
  gameId?: string;
  gameTitle?: string;
  title: string;
  slug: string;
  category: EventCategoryEnum;
  status: EventStatusEnum;
  eventStartAt: string;
  eventEndAt: string;
  totalSpectatorCapacity: number;
  remainingCapacity: number;
  minPriceIrr: number;
  coverUrl?: string;
}

export interface SpectatorEventResponse {
  id: string;
  venueId: string;
  venueName: string;
  venueSlug: string;
  venueAddress: string;
  cityName: string;
  matchId?: string;
  gameId?: string;
  gameTitle?: string;
  gameCoverUrl?: string;
  title: string;
  slug: string;
  description?: string;
  category: EventCategoryEnum;
  status: EventStatusEnum;
  eventStartAt: string;
  eventEndAt: string;
  salesStartAt: string;
  salesEndAt: string;
  totalSpectatorCapacity: number;
  totalTicketsSold: number;
  remainingCapacity: number;
  maxTicketsPerUser: number;
  coverAttachmentId?: string;
  coverUrl?: string;
  termsAndConditions?: string;
  cancellationReason?: string;
  minTicketPriceIrr: number;
  maxTicketPriceIrr: number;
  tiers: EventTicketTierResponse[];
  createdAt: string;
  seo?: SeoMetadata;
}

export interface SpectatorTicketResponse {
  ticketId: string;
  ticketCode: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  tierId: string;
  tierName: string;
  pricePaidIrr: number;
  status: EventTicketStatusEnum;
  eventStartAt: string;
  eventEndAt: string;
  checkedInAt?: string;
  createdAt: string;
}

export interface TicketPassResponse {
  ticketId: string;
  ticketCode: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  venueAddress: string;
  tierName: string;
  tierDescription?: string;
  pricePaidIrr: number;
  holderDisplayName: string;
  eventStartAt: string;
  eventEndAt: string;
  status: EventTicketStatusEnum;
  qrPayload: string;
}

export interface GateScanResponse {
  valid: boolean;
  ticketId?: string;
  ticketCode?: string;
  holderDisplayName?: string;
  tierName?: string;
  eventTitle?: string;
  checkedInAt?: string;
  message: string;
}

export interface EventPeerResponse {
  userId: string;
  username: string;
  displayName: string;
  gamerTag?: string;
  avatarUrl?: string;
  officialRankScore?: number;
  casualRankScore?: number;
  tierOrSeatName?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  intent?: string;
}

// ================= ESCROW MARKETPLACE STORE =================
export interface StoreFilter {
  query?: string;
  category?: StoreCategoryEnum;
  status?: StoreStatusEnum;
  verifiedOnly?: boolean;
  venueId?: string;
}

export interface ProductFilter {
  query?: string;
  storeId?: string;
  gameId?: string;
  productType?: ProductTypeEnum;
  digitalCategory?: DigitalProductCategoryEnum;
  status?: ProductStatusEnum;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  discountedOnly?: boolean;
}

export interface StoreOrderFilter {
  buyerUserId?: string;
  storeId?: string;
  status?: StoreOrderStatusEnum;
  deliveryMethod?: OrderDeliveryMethodEnum;
  isSettled?: boolean;
  fromDate?: string;
  toDate?: string;
}

export interface CreateStoreRequest {
  name: string;
  description?: string;
  storeCategory: StoreCategoryEnum;
  venueId?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface UpdateStoreRequest {
  name?: string;
  description?: string;
  storeCategory?: StoreCategoryEnum;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CreateStoreContractVersionRequest {
  commissionRate: number;
  holdingPeriodHours?: number;
  shebaNumber: string;
  accountNumber?: string;
  cardNumber?: string;
  accountOwnerName: string;
  bankName: string;
  notes?: string;
}

export interface CreateProductRequest {
  title: string;
  description?: string;
  productType: ProductTypeEnum;
  digitalCategory?: DigitalProductCategoryEnum;
  gameId?: string;
  priceIrr: number;
  discountPriceIrr?: number;
  stockQuantity: number;
  digitalBuyerRequirements?: string;
  allowShipping?: boolean;
  allowVenuePickup?: boolean;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
  status?: ProductStatusEnum;
}

export interface OrderItemRequest {
  productId: string;
  quantity: number;
}

export interface CreateStoreOrderRequest {
  storeId: string;
  deliveryMethod: OrderDeliveryMethodEnum;
  items: OrderItemRequest[];
  buyerInGameUid?: string;
  buyerInGameTag?: string;
  buyerInGameRegion?: string;
  shippingAddress?: string;
  notes?: string;
}

export interface FulfillOrderRequest {
  deliveryNotes?: string;
  shippingTrackingCode?: string;
}

export interface DisputeOrderRequest {
  disputeReason: string;
}

export interface StoreResolveDisputeRequest {
  resolution: OrderDisputeResolutionEnum;
  adminNotes: string;
}

export interface StoreSummaryResponse {
  id: string;
  name: string;
  slug: string;
  storeCategory: StoreCategoryEnum;
  status: StoreStatusEnum;
  verified: boolean;
  rating: number;
  totalOrdersCount: number;
  logoUrl?: string;
}

export interface StoreResponse {
  id: string;
  name: string;
  slug: string;
  description?: string;
  storeCategory: StoreCategoryEnum;
  status: StoreStatusEnum;
  ownerUserId: string;
  venueId?: string;
  verified: boolean;
  phone?: string;
  email?: string;
  address?: string;
  rating: number;
  totalOrdersCount: number;
  logoUrl?: string;
  bannerUrl?: string;
  createdAt: string;
}

export interface StoreContractVersionResponse {
  id: string;
  contractId: string;
  versionNumber: number;
  commissionRate: number;
  taxRate: number;
  holdingPeriodHours: number;
  minimumWithdrawalIrr: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  maskedShebaNumber?: string;
  maskedCardNumber?: string;
  accountOwnerName: string;
  bankName: string;
  verified: boolean;
  verifiedAt?: string;
  verifiedByUserId?: string;
  signedContractDocumentUrl?: string;
  createdAt: string;
}

export interface StoreContractResponse {
  id: string;
  storeId: string;
  status: StoreContractStatusEnum;
  notes?: string;
  activeVersion?: StoreContractVersionResponse;
  versions: StoreContractVersionResponse[];
  createdAt: string;
}

export interface ProductSummaryResponse {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  slug: string;
  productType: ProductTypeEnum;
  digitalCategory?: DigitalProductCategoryEnum;
  gameId?: string;
  priceIrr: number;
  discountPriceIrr?: number;
  effectivePriceIrr: number;
  inStock: boolean;
  status: ProductStatusEnum;
  coverImageUrl?: string;
  rating: number;
}

export interface ProductResponse {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  slug: string;
  description?: string;
  productType: ProductTypeEnum;
  digitalCategory?: DigitalProductCategoryEnum;
  gameId?: string;
  gameTitle?: string;
  priceIrr: number;
  discountPriceIrr?: number;
  effectivePriceIrr: number;
  stockQuantity: number;
  inStock: boolean;
  status: ProductStatusEnum;
  digitalBuyerRequirements?: string;
  allowShipping: boolean;
  allowVenuePickup: boolean;
  salesCount: number;
  rating: number;
  coverImageUrl?: string;
  galleryImageUrls: string[];
  createdAt: string;
}

export interface StoreOrderItemResponse {
  id: string;
  productId: string;
  productTitle: string;
  productType: ProductTypeEnum;
  digitalCategory?: DigitalProductCategoryEnum;
  gameId?: string;
  unitPriceIrr: number;
  quantity: number;
  totalPriceIrr: number;
}

export interface StoreOrderResponse {
  id: string;
  orderNumber: string;
  buyerUserId: string;
  storeId: string;
  storeName: string;
  status: StoreOrderStatusEnum;
  totalAmountIrr: number;
  commissionRate: number;
  platformFeeIrr: number;
  merchantNetShareIrr: number;
  deliveryMethod: OrderDeliveryMethodEnum;
  buyerInGameUid?: string;
  buyerInGameTag?: string;
  buyerInGameRegion?: string;
  shippingAddress?: string;
  shippingTrackingCode?: string;
  deliveryNotes?: string;
  deliveryProofUrl?: string;
  paidAt?: string;
  deliveredAt?: string;
  autoCompleteAt?: string;
  completedAt?: string;
  settlementEligibleAt?: string;
  settled: boolean;
  settledAt?: string;
  disputedAt?: string;
  disputeTicketId?: string;
  disputeReason?: string;
  cancellationReason?: string;
  items: StoreOrderItemResponse[];
  createdAt: string;
}

export interface StoreLedgerResponse {
  id: string;
  storeId: string;
  holdingBalanceIrr: number;
  availableBalanceIrr: number;
  settlementPendingBalanceIrr: number;
  totalPaidOutIrr: number;
}

