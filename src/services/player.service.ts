import {
  apiGet,
  apiGetPaged,
  apiPatch,
  apiPost,
  safePublicGet,
  safePublicPagedGet,
} from './api-client';
import type {
  AddPlatformAccountRequest,
  CreateOrUpdatePlayerGameProfileRequest,
  LeaderboardFilter,
  LeaderboardResponse,
  PageableParams,
  PagedResponse,
  PlatformAccountResponse,
  PlayerGamePanelResponse,
  PlayerGameProfileResponse,
  PlayerPassportResponse,
  PlayerPublicCardResponse,
  RankClaimResponse,
  ReviewRankClaimRequest,
  SubmitRankClaimRequest,
  TitleHoldingResponse,
  TitleScopeTypeEnum,
  VerifiedCollectionItemResponse,
} from '@/types';

export const playerService = {
  getMyPassport: () => apiGet<PlayerPassportResponse>('/players/me/passport'),

  getPlayerPassport: (userId: string) =>
    apiGet<PlayerPassportResponse>(`/players/${userId}/passport`, {
      allowAnonymousFallback: true,
    }),

  getPlayerCard: (userId: string) =>
    apiGet<PlayerPublicCardResponse>(`/players/${userId}/card`, {
      allowAnonymousFallback: true,
    }),

  getMyPlatformAccounts: () =>
    apiGet<PlatformAccountResponse[]>('/players/me/platform-accounts'),

  addPlatformAccount: (payload: AddPlatformAccountRequest) =>
    apiPost<PlatformAccountResponse, AddPlatformAccountRequest>(
      '/players/me/platform-accounts',
      payload,
    ),

  upsertMyGameProfile: (payload: CreateOrUpdatePlayerGameProfileRequest) =>
    apiPost<PlayerGameProfileResponse, CreateOrUpdatePlayerGameProfileRequest>(
      '/players/me/game-profiles',
      payload,
    ),

  getMyGameProfiles: () => apiGet<PlayerGameProfileResponse[]>('/players/me/game-profiles'),

  getPlayerGameProfiles: (userId: string) =>
    safePublicGet<PlayerGameProfileResponse[]>(`/players/${userId}/game-profiles`, []),

  getPlayerGameProfile: (userId: string, gameId: string) =>
    apiGet<PlayerGameProfileResponse>(`/players/${userId}/game-profiles/${gameId}`, {
      allowAnonymousFallback: true,
    }),

  getGameLeaderboard: (gameId: string) =>
    safePublicGet<PlayerGameProfileResponse[]>(`/players/games/${gameId}/leaderboard`, []),

  getKingOfTheHill: (gameId: string, venueId: string) =>
    safePublicGet<PlayerGameProfileResponse | null>(
      `/players/games/${gameId}/venues/${venueId}/king-of-the-hill`,
      null,
    ),

  getMyGamePanel: (gameId: string) =>
    apiGet<PlayerGamePanelResponse>(`/players/me/game-profiles/${gameId}/panel`),

  getPlayerGamePanel: (userId: string, gameId: string) =>
    apiGet<PlayerGamePanelResponse>(`/players/${userId}/game-profiles/${gameId}/panel`, {
      allowAnonymousFallback: true,
    }),

  submitRankClaim: (payload: SubmitRankClaimRequest) =>
    apiPost<RankClaimResponse, SubmitRankClaimRequest>('/players/me/rank-claims', payload),

  getMyRankClaims: () => apiGet<RankClaimResponse[]>('/players/me/rank-claims'),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getPendingRankClaims: (params?: PageableParams): Promise<PagedResponse<RankClaimResponse>> =>
    apiGetPaged<RankClaimResponse>('/players/rank-claims/pending', { params }),

  reviewRankClaim: (claimId: string, payload: ReviewRankClaimRequest) =>
    apiPost<RankClaimResponse, ReviewRankClaimRequest>(
      `/players/rank-claims/${claimId}/review`,
      payload,
    ),

  getMyTitles: () => apiGet<TitleHoldingResponse[]>('/players/titles/me'),

  getPlayerTitles: (userId: string) =>
    safePublicGet<TitleHoldingResponse[]>(`/players/titles/user/${userId}`, []),

  getScopedTitles: (gameId: string, scopeType: TitleScopeTypeEnum, scopeId?: string) =>
    safePublicGet<TitleHoldingResponse[]>(`/players/titles/scopes/${gameId}`, [], {
      params: { scopeType, ...(scopeId ? { scopeId } : {}) },
    }),

  getPlayerCollection: (
    playerId: string,
    params?: { gameId?: string; featuredOnly?: boolean } & PageableParams,
  ) => safePublicPagedGet<VerifiedCollectionItemResponse>(`/players/${playerId}/collection`, { params }),

  getMyCollection: (params?: { gameId?: string; featuredOnly?: boolean } & PageableParams) =>
    apiGetPaged<VerifiedCollectionItemResponse>('/players/me/collection', { params }),

  toggleCollectionFeatured: (collectionId: string) =>
    apiPatch<VerifiedCollectionItemResponse>(`/players/me/collection/${collectionId}/featured`),

  getLeaderboards: (params?: LeaderboardFilter) =>
    safePublicGet<LeaderboardResponse | null>('/players/leaderboards', null, { params }),
};

