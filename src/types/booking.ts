// ============================================================================
// HAMHARIF (هم‌حریف) — Domain 4: Bookings, Open Lobbies & Operator Reception
// ============================================================================

import type {
  BookingStatusEnum,
  BookingTypeEnum,
  EquipmentTypeEnum,
  LobbyParticipantStatusEnum,
  PaymentMethodEnum,
  ResourceSessionStatusEnum,
  ResourceStatusEnum,
} from './enums';

export interface BookingFilter {
  userId?: string;
  venueId?: string;
  resourceId?: string;
  status?: BookingStatusEnum;
  bookingType?: BookingTypeEnum;
  fromDate?: string; // Instant
  toDate?: string; // Instant
  search?: string;
}

export interface EmptySlotFilter {
  cityId?: string;
  venueId?: string;
  equipmentType?: string;
  maxResults?: number;
}

export interface OpenLobbyFilter {
  venueId?: string;
  cityId?: string;
  resourceId?: string;
  slotDate?: string; // LocalDate YYYY-MM-DD
  minAvailableSlots?: number;
}

export interface HoldBookingRequest {
  venueId: string;
  resourceId: string;
  slotStart: string; // Instant
  slotEnd: string; // Instant
  quantity?: number;
  playerCount?: number;
  isOpenLobby?: boolean;
  openSlotsCount?: number;
  notes?: string;
}

export interface CancelBookingRequest {
  reason?: string;
}

export interface RescheduleBookingRequest {
  newSlotStart: string; // Instant
  newSlotEnd: string; // Instant
}

export interface WalkInBookingRequest {
  venueId: string;
  resourceId: string;
  paymentMethod: PaymentMethodEnum;
  durationMinutes: number;
  quantity?: number;
  playerCount?: number;
  guestName?: string;
  guestMobile?: string;
  registeredUserId?: string;
  assignedUnitNumber?: string;
  notes?: string;
}

export interface CheckInRequest {
  qrCodePayload?: string;
  bookingNumber?: string;
  assignedUnitNumber?: string;
  notes?: string;
}

export interface ExtendSessionRequest {
  additionalMinutes: number;
  notes?: string;
}

export interface BookingAvailableSlotResponse {
  resourceId: string;
  resourceNumber: string;
  resourceName: string;
  equipmentType: EquipmentTypeEnum;
  availableUnits: number;
  totalBookableUnits: number;
  slotStart: string;
  slotEnd: string;
  baseHourlyRateIrr: number;
  payableAmountIrr: number;
  isHappyHour: boolean;
  happyHourDiscountPercent: number;
  isAvailable: boolean;
}

export interface HoldBookingResponse {
  bookingId: string;
  bookingNumber: string;
  status: BookingStatusEnum;
  holdExpiresAt: string;
  holdDurationSeconds: number;
  baseHourlyRateIrr: number;
  grossAmountIrr: number;
  discountAmountIrr: number;
  payableAmountIrr: number;
  isHappyHour: boolean;
  happyHourDiscountPercent: number;
  venueName: string;
  resourceName: string;
  paymentGatewayUrl?: string;
}

export interface BookingResponse {
  id: string;
  bookingNumber: string;
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  resourceId: string;
  resourceName: string;
  resourceNumber: string;
  equipmentType: EquipmentTypeEnum;
  gameId?: string;
  bookingType: BookingTypeEnum;
  status: BookingStatusEnum;
  quantity: number;
  playerCount?: number;
  slotStart: string;
  slotEnd: string;
  baseHourlyRateIrr: number;
  grossAmountIrr: number;
  discountAmountIrr: number;
  payableAmountIrr: number;
  isHappyHour: boolean;
  happyHourDiscountPercent: number;
  confirmedAt?: string;
  qrToken?: string;
  qrCodePayload?: string;
  cancellationPenaltyIrr?: number;
  refundAmountIrr?: number;
  cancellationReason?: string;
  isOpenLobby?: boolean;
  openSlotsCount?: number;
  notes?: string;
  createdAt: string;
}

export interface BookingSummaryResponse {
  id: string;
  bookingNumber: string;
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  resourceId: string;
  resourceName: string;
  resourceNumber: string;
  bookingType: BookingTypeEnum;
  status: BookingStatusEnum;
  quantity: number;
  playerCount?: number;
  slotStart: string;
  slotEnd: string;
  payableAmountIrr: number;
  isHappyHour: boolean;
  createdAt: string;
}

export interface CancelBookingResponse {
  bookingId: string;
  status: BookingStatusEnum;
  payableAmountIrr: number;
  cancellationPenaltyIrr: number;
  refundAmountIrr: number;
  penaltyPercentage: number;
  reason?: string;
}

export interface BoostedEmptySlotResponse {
  venueId: string;
  venueName: string;
  venueSlug: string;
  city: string;
  resourceId: string;
  resourceName: string;
  equipmentType: string;
  slotStart: string;
  slotEnd: string;
  remainingUnits: number;
  totalUnits: number;
  hourlyRateIrr: number;
  boosted: boolean;
  priorityScore: number;
  discountBadge?: string;
}

export interface LobbyParticipantSummaryResponse {
  participantId: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  joinedAt: string;
  status: LobbyParticipantStatusEnum;
  shareAmountIrr: number;
}

export interface OpenLobbyResponse {
  bookingId: string;
  bookingNumber: string;
  venueId: string;
  venueName: string;
  resourceId: string;
  resourceName: string;
  resourceType: string;
  equipmentType: string;
  slotStart: string;
  slotEnd: string;
  hostUserId: string;
  hostUsername: string;
  hostDisplayName: string;
  hostAvatarUrl?: string;
  totalSlots: number;
  openSlotsCount: number;
  sharePricePerPlayerIrr: number;
  notes?: string;
  participants: LobbyParticipantSummaryResponse[];
}

export interface JoinLobbyResponse {
  participantId: string;
  bookingId: string;
  userId: string;
  shareAmountIrr: number;
  status: LobbyParticipantStatusEnum;
  joinedAt: string;
  remainingOpenSlots: number;
  message: string;
}

export interface WalkInResponse {
  bookingId: string;
  bookingNumber: string;
  resourceSessionId: string;
  venueId: string;
  venueName: string;
  resourceId: string;
  resourceName: string;
  resourceNumber: string;
  startedAt: string;
  scheduledEndAt: string;
  payableAmountIrr: number;
  paymentMethod: PaymentMethodEnum;
  guestName?: string;
  guestMobile?: string;
  assignedUnitNumber?: string;
}

export interface CheckInResponse {
  checkInRecordId: string;
  bookingId: string;
  bookingNumber: string;
  resourceSessionId: string;
  venueName: string;
  resourceName: string;
  resourceNumber: string;
  checkedInAt: string;
  late: boolean;
  lateMinutes: number;
  gamerName: string;
  assignedUnitNumber?: string;
}

export interface ResourceSessionResponse {
  id: string;
  bookingId: string;
  venueId: string;
  venueName: string;
  resourceId: string;
  resourceName: string;
  resourceNumber: string;
  userId?: string;
  userName?: string;
  operatorId: string;
  startedAt: string;
  scheduledEndAt: string;
  actualEndedAt?: string;
  extendedMinutes?: number;
  status: ResourceSessionStatusEnum;
  notes?: string;
  assignedUnitNumber?: string;
}

export interface SlotScheduleDto {
  slotStart: string;
  slotEnd: string;
  occupiedUnits: number;
  totalBookableUnits: number;
  remainingUnits: number;
  isOccupied: boolean;
  bookingStatus?: BookingStatusEnum;
  bookingNumber?: string;
  gamerName?: string;
}

export interface ResourceScheduleDto {
  resourceId: string;
  resourceNumber: string;
  resourceName: string;
  equipmentType: EquipmentTypeEnum;
  totalUnits: number;
  activeUnits: number;
  bookableUnits: number;
  status: ResourceStatusEnum;
  slots: SlotScheduleDto[];
}

export interface VenueScheduleGridResponse {
  venueId: string;
  venueName: string;
  date: string;
  resources: ResourceScheduleDto[];
}

