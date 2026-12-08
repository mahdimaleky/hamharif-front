// ============================================================================
// HAMHARIF (هم‌حریف) — Auth, Identity & Referrals Types
// Derived strictly from ../docs/FRONTEND_API_CONTRACT.md Domain 1
// ============================================================================

import type { PagedResponse, PrivacySettings } from './common';
import type { ReferralRewardStatusEnum, UserRoleEnum, UserStatusEnum } from './enums';

export interface SendOtpRequest {
  mobileNumber: string; // @NotBlank, @ValidMobileNumber
}

export interface VerifyOtpRequest {
  mobileNumber: string; // @NotBlank, @ValidMobileNumber
  code: string; // @NotBlank, @Pattern(^\d{5}$)
  referralCode?: string;
}

export interface RegisterPasswordRequest {
  mobileNumber: string;
  username: string;
  displayName: string;
  password: string;
  referralCode?: string;
}

export interface PasswordLoginRequest {
  identifier: string; // username, email, or mobileNumber
  password: string;
}

export interface GoogleAuthRequest {
  idToken: string;
  referralCode?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface OperatorVenueDto {
  venueId: string; // UUID
  venueName: string;
  operatorRole: string;
  permissions: string[];
}

export interface UserProfileExtras {
  avatarUrl?: string;
  bio?: string;
  provinceId?: string;
  provinceName?: string;
  cityId?: string;
  cityName?: string;
  districtId?: string;
  districtName?: string;
  latitude?: number;
  longitude?: number;
}

export interface UserSummaryResponse {
  id: string; // UUID
  username: string;
  displayName: string;
  mobileNumber?: string;
  email?: string;
  birthDate?: string; // LocalDate YYYY-MM-DD
  role: UserRoleEnum;
  status: UserStatusEnum;
  referralCode?: string;
  influencerVerified: boolean;
  venueOperator: boolean;
  managedVenues?: OperatorVenueDto[];
  privacySettings?: PrivacySettings;
  createdAt: string; // Instant
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string; // default: "Bearer"
  expiresIn: number; // seconds
  user: UserSummaryResponse;
}

export interface ReferredUserSummaryResponse {
  userId: string;
  displayName: string;
  mobileNumber: string;
  status: ReferralRewardStatusEnum;
  registeredAt: string; // Instant
  qualifiedAt?: string; // Instant
}

export interface ReferralStatsResponse {
  referralCode: string;
  shareLink: string;
  totalInvitedCount: number;
  qualifiedCount: number;
  pendingCount: number;
  totalPointsEarned: number;
  referredUsers: PagedResponse<ReferredUserSummaryResponse>;
}

/**
 * Decoded JWT payload claims per Section 1.2 of API contract.
 */
export interface JwtClaims {
  sub: string;
  username?: string;
  role?: UserRoleEnum;
  status?: UserStatusEnum;
  isOperator?: boolean;
  operatorVenueIds?: string[];
  exp?: number;
  iat?: number;
}

