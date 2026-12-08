// ============================================================================
// HAMHARIF (هم‌حریف) — Domains 5 & 7: Players, Passport, Collections, Leaderboards & Teams
// ============================================================================

import type { SeoMetadata } from './common';
import type {
  EquipmentTypeEnum,
  GamingPlatformEnum,
  LeaderboardScopeEnum,
  RankClaimStatusEnum,
  RankingTypeEnum,
  SkillLevelEnum,
  TeamMemberStatusEnum,
  TeamRoleEnum,
  TeamStatusEnum,
  TitleScopeTypeEnum,
} from './enums';
import type { VenueChampionDto } from './venue';

export interface LeaderboardFilter {
  scope?: LeaderboardScopeEnum;
  rankingType?: RankingTypeEnum;
  gameId?: string;
  scopeEntityId?: string;
  limit?: number;
}

export interface AddPlatformAccountRequest {
  platform: string;
  platformUsername?: string;
  platformAccountId?: string;
  primaryDeviceId?: string;
}

export interface CreateOrUpdatePlayerGameProfileRequest {
  gameId: string;
  playerId?: string;
  gamingAccountId?: string;
  skillLevel?: SkillLevelEnum;
  inGameIdentifier?: string;
  primaryRole?: string;
  customAttributes?: string;
  customAttributesMap?: Record<string, unknown>;
}

export interface SubmitRankClaimRequest {
  gameId?: string;
  gameTitle?: string;
  platformAccountId?: string;
  platformName?: string;
  claimedTier: string;
  claimedDivision?: string;
  claimedScore?: string;
  season?: string;
  description?: string;
  proofAttachmentId?: string;
  additionalAttachmentIds?: string[];
}

export interface ReviewRankClaimRequest {
  status: RankClaimStatusEnum;
  adminNotes?: string;
}

export interface PlayerDeviceResponse {
  id: string;
  playerId: string;
  equipmentType: EquipmentTypeEnum;
  modelName: string;
  canHostGames: boolean;
}

export interface GamingAccountResponse {
  id: string;
  playerId: string;
  platform: GamingPlatformEnum;
  accountIdentifier: string;
  verified: boolean;
  primaryDeviceId?: string;
  primaryDeviceModel?: string;
}

export interface PlatformAccountResponse {
  id: string;
  platform: string;
  platformUsername?: string;
  platformAccountId?: string;
  verified: boolean;
  primaryDeviceId?: string;
}

export interface PlayerPassportResponse {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  totalOfficialMatches: number;
  totalWins: number;
  totalLosses: number;
  winRatePercent: number;
  currentWinStreak: number;
  longestWinStreak: number;
  officialRankScore: number;
  casualRankScore: number;
  totalCasualMatches: number;
  casualWins: number;
  casualLosses: number;
  casualWinStreak: number;
  casualWinRatePercent: number;
  hallOfFameTitles?: string;
  kingOfHill: boolean;
  availableForMatch: boolean;
  updatedAt: string;
  seo?: SeoMetadata;
}

export interface PlayerPublicCardResponse {
  userId: string;
  username: string;
  displayName: string;
  officialRankScore: number;
  casualRankScore: number;
  totalCasualMatches: number;
  totalOfficialMatches: number;
  totalWins: number;
  totalLosses: number;
  winRatePercent: number;
  currentWinStreak: number;
  longestWinStreak: number;
  hallOfFameTitles?: string;
  kingOfHill: boolean;
  platformAccounts: PlatformAccountResponse[];
}

export interface PlayerGameProfileResponse {
  id: string;
  playerId: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  gameTitleFa?: string;
  gamingAccountId?: string;
  primaryDeviceId?: string;
  primaryDeviceName?: string;
  skillLevel?: SkillLevelEnum;
  inGameIdentifier?: string;
  primaryRole?: string;
  officialRankScore: number;
  totalMatches: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  currentWinStreak: number;
  longestWinStreak: number;
  kingOfHill: boolean;
  kingOfHillVenueId?: string;
  kingOfHillVenueName?: string;
  kingOfHillAchievedAt?: string;
  verifiedExternalRank?: string;
  customAttributes?: Record<string, unknown>;
}

export interface VerifiedCollectionItemResponse {
  id: string;
  playerId: string;
  orderId: string;
  productId: string;
  storeId: string;
  storeName: string;
  gameId?: string;
  itemTitle: string;
  itemType: string;
  itemCategory?: string;
  itemCoverUrl?: string;
  featured: boolean;
  verifiedPurchaseBadge: boolean;
  purchasedAt: string;
}

export interface GameSummaryDto {
  id: string;
  title: string;
  titleFa?: string;
  category: string;
  genre: string;
  compatibleEquipmentTypes: EquipmentTypeEnum[];
  coverUrl?: string;
}

export interface PlayerGamePanelResponse {
  profile: PlayerGameProfileResponse;
  gameDetails: GameSummaryDto;
  primaryDevice?: PlayerDeviceResponse;
  gamingAccount?: GamingAccountResponse;
  venueTitles: VenueChampionDto[];
  verifiedExternalRank?: string;
  verifiedCollection: VerifiedCollectionItemResponse[];
}

export interface RankClaimResponse {
  id: string;
  userId: string;
  username: string;
  gameId?: string;
  gameTitle?: string;
  platformAccountId?: string;
  platformName?: string;
  claimedRank?: string;
  claimedTier: string;
  claimedDivision?: string;
  claimedScore?: string;
  season?: string;
  proofAttachmentId?: string;
  proofUrl?: string;
  evidenceUrls?: string[];
  description?: string;
  status: RankClaimStatusEnum;
  adminReviewerId?: string;
  reviewedAt?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface TitleHoldingResponse {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  gameId: string;
  gameTitle: string;
  gameTitleFa?: string;
  scopeType: TitleScopeTypeEnum;
  scopeId?: string;
  titleName: string;
  titleNameFa?: string;
  matchId: string;
  active: boolean;
  defensesCount: number;
  acquiredAt: string;
  lostAt?: string;
}

export interface LeaderboardPodiumEntryResponse {
  podiumPosition: number;
  rank: number;
  userId: string;
  playerId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  score: number;
  level: number;
  winRate: number;
  totalMatches: number;
  title?: string;
}

export interface LeaderboardEntryResponse {
  rank: number;
  userId: string;
  playerId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  score: number;
  level: number;
  winRate: number;
  totalMatches: number;
  cityName?: string;
  rankChange: number;
}

export interface MyRankResponse {
  userId: string;
  rank: number;
  score: number;
  level: number;
  percentile: number;
  gapToNextRank?: number;
  rankTier: string;
}

export interface LeaderboardResponse {
  scope: LeaderboardScopeEnum;
  rankingType: RankingTypeEnum;
  gameId?: string;
  gameTitle?: string;
  scopeEntityId?: string;
  scopeEntityName?: string;
  podium: LeaderboardPodiumEntryResponse[];
  rankings: LeaderboardEntryResponse[];
  myRank?: MyRankResponse;
  totalPlayers: number;
}

// ================= TEAMS & CLANS =================
export interface CreateTeamRequest {
  name: string;
  tag: string;
  gameId?: string;
  logoAttachmentId?: string;
  bio?: string;
}

export interface UpdateTeamRequest {
  name?: string;
  tag?: string;
  logoAttachmentId?: string;
  bio?: string;
}

export interface InviteTeamMemberRequest {
  userId: string;
  role?: TeamRoleEnum;
}

export interface ChangeMemberRoleRequest {
  role: TeamRoleEnum;
}

export interface TeamResponse {
  id: string;
  name: string;
  slug: string;
  tag: string;
  captainId: string;
  captainUsername: string;
  captainDisplayName: string;
  gameId?: string;
  gameTitle?: string;
  logoAttachmentId?: string;
  logoUrl?: string;
  bio?: string;
  status: TeamStatusEnum;
  eloRating: number;
  totalMatches: number;
  wins: number;
  losses: number;
  draws: number;
  winRatePercent: number;
  memberCount: number;
  createdAt: string;
}

export interface TeamMemberResponse {
  id: string;
  teamId: string;
  teamName: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: TeamRoleEnum;
  status: TeamMemberStatusEnum;
  joinedAt?: string;
}

