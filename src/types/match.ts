// ============================================================================
// HAMHARIF (هم‌حریف) — Domains 6 & 8: Matches, Matchmaking & Tournaments
// ============================================================================

import type { SeoMetadata, TournamentBracketMetadata } from './common';
import type {
  DisputeResolutionEnum,
  DisputeStatusEnum,
  MatchFormatEnum,
  MatchModeEnum,
  MatchRoleEnum,
  MatchStatusEnum,
  MatchTypeEnum,
  MemorialPhotoStatusEnum,
  ParticipantResultEnum,
  TauntCategoryEnum,
  TournamentFormatEnum,
  TournamentMatchStatusEnum,
  TournamentParticipantStatusEnum,
  TournamentParticipantTypeEnum,
  TournamentStatusEnum,
} from './enums';

// ================= MATCHES & MATCHMAKING =================
export interface MatchmakingFilter {
  gameId?: string;
  cityId?: string;
  maxEloDifference?: number;
  isOnlineOnly?: boolean;
  devicePlatform?: string;
  matchFormat?: MatchFormatEnum;
  limit?: number;
}

export interface CreateChallengeRequest {
  defenderUserId?: string;
  defenderUsername?: string;
  venueId: string;
  resourceId?: string;
  gameId?: string;
  gameTitle?: string;
  matchType: MatchTypeEnum;
  matchFormat?: MatchFormatEnum;
  team1Id?: string;
  team2Id?: string;
  teamName?: string;
  scheduledStartTime: string; // Instant
  scheduledEndTime: string; // Instant
  selectedTauntDialogId?: string;
}

export interface AcceptChallengeRequest {
  selectedTauntDialogId?: string;
}

export interface RejectChallengeRequest {
  reason?: string;
}

export interface CreateCasualMatchRequest {
  defenderUserId: string;
  gameId: string;
  playerDeviceId?: string;
  challengerTeamId?: string;
  defenderTeamId?: string;
  matchFormat?: MatchFormatEnum;
  notes?: string;
}

export interface SubmitCasualScoreRequest {
  myScore: number;
  opponentScore: number;
  scoreProofAttachmentId: string;
}

export interface PayMatchShareRequest {
  paymentMethod: 'WALLET' | 'PAYMENT_GATEWAY';
  callbackUrl?: string;
  idempotencyKey?: string;
}

export interface FileDisputeRequest {
  reason: string;
  proofAttachmentId?: string;
}

export interface ResolveDisputeRequest {
  resolution: DisputeResolutionEnum;
  resolutionNotes?: string;
}

export interface CreateRevengeChallengeRequest {
  scheduledStartTime: string; // Instant
  scheduledEndTime: string; // Instant
  selectedTauntDialogId?: string;
}

export interface SubmitOfficialScoreRequest {
  scorePlayer1?: number;
  scorePlayer2?: number;
  scoreSide1?: number;
  scoreSide2?: number;
  winningSideIndex?: number;
  scoreDetails?: string;
  refereeNotes?: string;
}

export interface VerifyMatchResultRequest {
  approved: boolean;
  rejectionReason?: string;
  overrideWinningSideIndex?: number;
  overrideScoreSide1?: number;
  overrideScoreSide2?: number;
  notes?: string;
}

export interface UploadMemorialPhotoRequest {
  attachmentId: string;
  caption?: string;
}

export interface ReviewMemorialPhotoRequest {
  approved: boolean;
  rejectionReason?: string;
}

export interface ReportMemorialPhotoRequest {
  reason: string;
}

export interface MatchParticipantResponse {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  sideIndex: number;
  teamId?: string;
  teamName?: string;
  role: MatchRoleEnum;
  shareAmountIrr?: number;
  paid: boolean;
  paidAt?: string;
  paymentMethod?: string;
  billingTransactionId?: string;
  selectedTauntText?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  individualScore?: number;
  resultStatus?: ParticipantResultEnum;
}

export interface MatchResponse {
  id: string;
  matchCode: string;
  venueId?: string;
  venueName?: string;
  gameId?: string;
  gameTitle?: string;
  matchType: MatchTypeEnum;
  matchMode: MatchModeEnum;
  matchFormat: MatchFormatEnum;
  status: MatchStatusEnum;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  bookingId?: string;
  refereeId?: string;
  refereeDisplayName?: string;
  winnerId?: string;
  winnerDisplayName?: string;
  winningSideIndex?: number;
  winningTeamId?: string;
  winningTeamName?: string;
  scoreSide1?: number;
  scoreSide2?: number;
  sideScores?: Record<string, number>;
  scoreDetails?: Record<string, unknown>;
  refereeNotes?: string;
  refereeConfirmedAt?: string;
  forfeitUserId?: string;
  cancelReason?: string;
  reportedByUserId?: string;
  revengeWindowExpiresAt?: string;
  parentMatchId?: string;
  totalCostIrr?: number;
  paymentDeadline?: string;
  participants: MatchParticipantResponse[];
  createdAt: string;
}

export interface MatchSummaryResponse {
  id: string;
  matchCode: string;
  venueId?: string;
  venueName?: string;
  gameId?: string;
  gameTitle?: string;
  matchType: MatchTypeEnum;
  matchMode: MatchModeEnum;
  matchFormat: MatchFormatEnum;
  status: MatchStatusEnum;
  scheduledStartTime?: string;
  player1DisplayName?: string;
  player2DisplayName?: string;
  scoreSide1?: number;
  scoreSide2?: number;
  winningSideIndex?: number;
  winningTeamName?: string;
  winnerId?: string;
  winnerDisplayName?: string;
  totalCostIrr?: number;
  createdAt: string;
}

export interface MatchPaymentInitiationResponse {
  matchId: string;
  paymentMethod: string;
  paidAmountIrr: number;
  isFullyFunded: boolean;
  authorityToken?: string;
  paymentGatewayUrl?: string;
  status: string;
}

export interface MatchDisputeResponse {
  id: string;
  matchId: string;
  disputingUserId: string;
  disputingUserDisplayName: string;
  reason: string;
  proofAttachmentId?: string;
  status: DisputeStatusEnum;
  resolution?: DisputeResolutionEnum;
  seniorRefereeId?: string;
  seniorRefereeDisplayName?: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface MatchStoryCardResponse {
  matchId: string;
  matchCode: string;
  templateName: string;
  winnerDisplayName?: string;
  storyCardUrl?: string;
  storyCardMetadata?: string;
  isRevengeAvailable: boolean;
}

export interface MatchMemorialPhotoResponse {
  id: string;
  matchId: string;
  uploaderUserId: string;
  caption?: string;
  attachmentId: string;
  photoUrl: string;
  status: MemorialPhotoStatusEnum;
  reportCount: number;
  createdAt: string;
}

export interface OpponentCardResponse {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  cityId?: string;
  cityName?: string;
  level: number;
  officialRankScore: number;
  casualRankScore: number;
  winRate: number;
  totalMatches: number;
  currentWinStreak: number;
  primaryPlatform?: string;
  gameId?: string;
  gameTitle?: string;
  gameRankScore?: number;
  availableForMatch: boolean;
  eloDifference: number;
}

export interface TauntDialogResponse {
  id: string;
  dialogKey: string;
  phraseText: string;
  category: TauntCategoryEnum;
  minAgeRating?: number;
}

// ================= TOURNAMENTS =================
export interface TournamentFilter {
  venueId?: string;
  gameId?: string;
  status?: TournamentStatusEnum;
  format?: TournamentFormatEnum;
  participantType?: TournamentParticipantTypeEnum;
  search?: string;
}

export interface CreateTournamentRequest {
  gameId: string;
  title: string;
  description?: string;
  format: TournamentFormatEnum;
  participantType: TournamentParticipantTypeEnum;
  maxParticipants: number;
  registrationStartTime?: string;
  registrationEndTime?: string;
  startTime: string;
  entryFeeIrr?: number;
  prizePoolIrr?: number;
  rules?: string;
  bannerAttachmentId?: string;
}

export interface RegisterParticipantRequest {
  teamId?: string;
}

export interface ScheduleNodeMatchRequest {
  matchId: string;
}

export interface TournamentSummaryResponse {
  id: string;
  title: string;
  slug: string;
  venueName?: string;
  gameTitle: string;
  format: TournamentFormatEnum;
  participantType: TournamentParticipantTypeEnum;
  status: TournamentStatusEnum;
  maxParticipants: number;
  registeredParticipantsCount: number;
  prizePoolIrr: number;
  entryFeeIrr: number;
  startTime: string;
}

export interface TournamentResponse {
  id: string;
  venueId?: string;
  venueName?: string;
  gameId: string;
  gameTitle: string;
  title: string;
  slug: string;
  description?: string;
  bannerAttachmentId?: string;
  bannerUrl?: string;
  format: TournamentFormatEnum;
  participantType: TournamentParticipantTypeEnum;
  status: TournamentStatusEnum;
  maxParticipants: number;
  registeredParticipantsCount: number;
  registrationStartTime?: string;
  registrationEndTime?: string;
  startTime: string;
  endTime?: string;
  entryFeeIrr: number;
  prizePoolIrr: number;
  rules?: string;
  winnerParticipantId?: string;
  winnerDisplayName?: string;
  bracketMetadata?: TournamentBracketMetadata;
  createdAt: string;
  seo?: SeoMetadata;
}

export interface TournamentParticipantResponse {
  id: string;
  tournamentId: string;
  participantType: TournamentParticipantTypeEnum;
  userId?: string;
  userDisplayName?: string;
  teamId?: string;
  teamName?: string;
  displayName: string;
  seed?: number;
  status: TournamentParticipantStatusEnum;
  finalRank?: number;
  feePaidIrr: number;
  createdAt: string;
}

export interface TournamentMatchNodeResponse {
  id: string;
  tournamentId: string;
  roundNumber: number;
  matchIndexInRound: number;
  participant1Id?: string;
  participant1Name?: string;
  participant2Id?: string;
  participant2Name?: string;
  winnerParticipantId?: string;
  winnerName?: string;
  nextNodeId?: string;
  scheduledMatchId?: string;
  status: TournamentMatchStatusEnum;
  scoreSummary?: string;
}

export interface TournamentBracketResponse {
  tournamentId: string;
  tournamentTitle: string;
  metadata?: TournamentBracketMetadata;
  nodes: TournamentMatchNodeResponse[];
}

