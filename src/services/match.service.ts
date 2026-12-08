import { generateUuid } from '@/lib/utils';

import { apiGet, apiGetPaged, apiPost, safePublicGet } from './api-client';
import type {
  AcceptChallengeRequest,
  CreateCasualMatchRequest,
  CreateChallengeRequest,
  CreateRevengeChallengeRequest,
  FileDisputeRequest,
  MatchDisputeResponse,
  MatchmakingFilter,
  MatchMemorialPhotoResponse,
  MatchPaymentInitiationResponse,
  MatchResponse,
  MatchStatusEnum,
  MatchStoryCardResponse,
  MatchSummaryResponse,
  OpponentCardResponse,
  PageableParams,
  PayMatchShareRequest,
  RankClaimResponse,
  RejectChallengeRequest,
  ReportMemorialPhotoRequest,
  ResolveDisputeRequest,
  ReviewMemorialPhotoRequest,
  ReviewRankClaimRequest,
  SubmitCasualScoreRequest,
  SubmitOfficialScoreRequest,
  TauntCategoryEnum,
  TauntDialogResponse,
  UploadMemorialPhotoRequest,
  VerifyMatchResultRequest,
} from '@/types';

export const matchService = {
  // Matchmaking & Official/Casual Matches
  findOpponents: (params?: MatchmakingFilter) =>
    apiGet<OpponentCardResponse[]>('/matchmaking/opponents', { params }),

  createChallenge: (payload: CreateChallengeRequest) =>
    apiPost<MatchResponse, CreateChallengeRequest>('/matches/challenges', payload),

  acceptChallenge: (id: string, payload?: AcceptChallengeRequest) =>
    apiPost<MatchResponse, AcceptChallengeRequest>(`/matches/challenges/${id}/accept`, payload),

  rejectChallenge: (id: string, payload?: RejectChallengeRequest) =>
    apiPost<MatchResponse, RejectChallengeRequest>(`/matches/challenges/${id}/reject`, payload),

  cancelChallenge: (id: string) => apiPost<MatchResponse>(`/matches/challenges/${id}/cancel`),

  payMatchShare: (id: string, payload: PayMatchShareRequest) =>
    apiPost<MatchPaymentInitiationResponse, PayMatchShareRequest>(`/matches/${id}/pay`, {
      ...payload,
      idempotencyKey: payload.idempotencyKey || generateUuid(),
    }),

  createCasualChallenge: (payload: CreateCasualMatchRequest) =>
    apiPost<MatchResponse, CreateCasualMatchRequest>('/matches/casual/challenge', payload),

  acceptCasualMatch: (id: string) => apiPost<MatchResponse>(`/matches/casual/${id}/accept`),

  submitCasualScore: (id: string, payload: SubmitCasualScoreRequest) =>
    apiPost<MatchResponse, SubmitCasualScoreRequest>(
      `/matches/casual/${id}/submit-score`,
      payload,
    ),

  confirmCasualScore: (id: string, accepted: boolean) =>
    apiPost<MatchResponse>(`/matches/casual/${id}/confirm-score`, undefined, {
      params: { accepted },
    }),

  forfeitMatch: (id: string) => apiPost<MatchResponse>(`/matches/${id}/forfeit`),

  fileDispute: (id: string, payload: FileDisputeRequest) =>
    apiPost<MatchDisputeResponse, FileDisputeRequest>(`/matches/${id}/dispute`, payload),

  createRevengeChallenge: (id: string, payload: CreateRevengeChallengeRequest) =>
    apiPost<MatchResponse, CreateRevengeChallengeRequest>(`/matches/${id}/revenge`, payload),

  getMyMatches: (params?: PageableParams) =>
    apiGetPaged<MatchSummaryResponse>('/matches/me', { params }),

  getMatchById: (id: string) =>
    apiGet<MatchResponse>(`/matches/${id}`, { allowAnonymousFallback: true }),

  getMatchByCode: (code: string) =>
    apiGet<MatchResponse>(`/matches/code/${encodeURIComponent(code)}`, {
      allowAnonymousFallback: true,
    }),

  getMatchStory: (id: string) =>
    apiGet<MatchStoryCardResponse>(`/matches/${id}/story`, { allowAnonymousFallback: true }),

  getTaunts: (params?: {
    category?: TauntCategoryEnum;
    gamerAge?: number;
    userAge?: number;
  }) => safePublicGet<TauntDialogResponse[]>('/matches/taunts', [], { params }),

  // Operator Refereeing
  checkInPlayer: (id: string, playerId: string) =>
    apiPost<MatchResponse>(`/operator/matches/${id}/check-in/${playerId}`),

  startMatch: (id: string) => apiPost<MatchResponse>(`/operator/matches/${id}/start`),

  submitOfficialScore: (id: string, payload: SubmitOfficialScoreRequest) =>
    apiPost<MatchResponse, SubmitOfficialScoreRequest>(`/operator/matches/${id}/score`, payload),

  getVenueRefereeQueue: (
    venueId: string,
    params?: { status?: MatchStatusEnum } & PageableParams,
  ) => apiGetPaged<MatchResponse>(`/operator/matches/venue/${venueId}`, { params }),

  // Memorial Photos
  uploadMemorial: (matchId: string, payload: UploadMemorialPhotoRequest) =>
    apiPost<MatchMemorialPhotoResponse, UploadMemorialPhotoRequest>(
      `/matches/${matchId}/memorials`,
      payload,
    ),

  getMatchMemorials: (matchId: string) =>
    safePublicGet<MatchMemorialPhotoResponse[]>(`/matches/${matchId}/memorials`, []),

  reviewMemorial: (matchId: string, photoId: string, payload: ReviewMemorialPhotoRequest) =>
    apiPost<MatchMemorialPhotoResponse, ReviewMemorialPhotoRequest>(
      `/matches/${matchId}/memorials/${photoId}/review`,
      payload,
    ),

  reportMemorial: (photoId: string, payload: ReportMemorialPhotoRequest) =>
    apiPost<void, ReportMemorialPhotoRequest>(`/matches/memorials/${photoId}/report`, payload),

  getAdminReportedMemorials: (params?: PageableParams) =>
    apiGetPaged<MatchMemorialPhotoResponse>('/matches/admin/memorials/reported', { params }),

  // Admin Match Governance
  getAdminPendingVerificationMatches: (params?: PageableParams) =>
    apiGetPaged<MatchResponse>('/admin/matches/pending-verification', { params }),

  verifyAdminMatchResult: (id: string, payload: VerifyMatchResultRequest) =>
    apiPost<MatchResponse, VerifyMatchResultRequest>(`/admin/matches/${id}/verify`, payload),

  getAdminDisputes: (params?: PageableParams) =>
    apiGetPaged<MatchDisputeResponse>('/admin/matches/disputes', { params }),

  resolveAdminDispute: (id: string, payload: ResolveDisputeRequest) =>
    apiPost<MatchDisputeResponse, ResolveDisputeRequest>(
      `/admin/matches/disputes/${id}/resolve`,
      payload,
    ),

  getAdminRankClaims: (params?: PageableParams) =>
    apiGetPaged<RankClaimResponse>('/admin/matches/rank-claims', { params }),

  reviewAdminRankClaim: (id: string, payload: ReviewRankClaimRequest) =>
    apiPost<RankClaimResponse, ReviewRankClaimRequest>(
      `/admin/matches/rank-claims/${id}/review`,
      payload,
    ),
};

