'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { matchService, playerService, teamService, tournamentService } from '@/services';
import type {
  AcceptChallengeRequest,
  CreateCasualMatchRequest,
  CreateChallengeRequest,
  CreateOrUpdatePlayerGameProfileRequest,
  CreateRevengeChallengeRequest,
  CreateTeamRequest,
  FileDisputeRequest,
  LeaderboardFilter,
  MatchStatusEnum,
  MatchmakingFilter,
  PageableParams,
  PayMatchShareRequest,
  RegisterParticipantRequest,
  RejectChallengeRequest,
  SubmitCasualScoreRequest,
  SubmitOfficialScoreRequest,
  SubmitRankClaimRequest,
  TournamentFilter,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= PLAYERS =================
export function useMyPassportQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_PASSPORT,
    queryFn: () => playerService.getMyPassport(),
    enabled,
  });
}

export function useMyGameProfilesQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_GAME_PROFILES,
    queryFn: () => playerService.getMyGameProfiles(),
    enabled,
  });
}

export function useMyGamePanelQuery(gameId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_GAME_PANEL(gameId ?? ''),
    queryFn: () => playerService.getMyGamePanel(gameId!),
    enabled: Boolean(gameId),
  });
}

export function useMyCollectionQuery(
  params?: { gameId?: string; featuredOnly?: boolean } & PageableParams,
) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_COLLECTION(params as Record<string, unknown>),
    queryFn: () => playerService.getMyCollection(params),
  });
}

export function useLeaderboardQuery(params?: LeaderboardFilter) {
  return useQuery({
    queryKey: QUERY_KEYS.LEADERBOARD(params as Record<string, unknown>),
    queryFn: () => playerService.getLeaderboards(params),
  });
}

export function useUpsertGameProfileMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateOrUpdatePlayerGameProfileRequest) =>
      playerService.upsertMyGameProfile(payload),
    successMessage: 'پروفایل بازی به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_GAME_PROFILES });
    },
  });
}

export function useSubmitRankClaimMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: SubmitRankClaimRequest) => playerService.submitRankClaim(payload),
    successMessage: 'درخواست تایید رنک برای بررسی ادمین ارسال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_RANK_CLAIMS });
    },
  });
}

// ================= MATCHES =================
export function useMatchmakingOpponentsQuery(params?: MatchmakingFilter, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MATCHMAKING_OPPONENTS(params as Record<string, unknown>),
    queryFn: () => matchService.findOpponents(params),
    enabled,
  });
}

export function useMyMatchesQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_MATCHES(params as Record<string, unknown>),
    queryFn: () => matchService.getMyMatches(params),
    enabled,
  });
}

export function useMatchDetailQuery(matchId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.MATCH_DETAIL(matchId ?? ''),
    queryFn: () => matchService.getMatchById(matchId!),
    enabled: Boolean(matchId),
  });
}

export function useTauntsQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.MATCH_TAUNTS(),
    queryFn: () => matchService.getTaunts(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCreateChallengeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateChallengeRequest) => matchService.createChallenge(payload),
    successMessage: 'چالش رسمی برای حریف ارسال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', 'my'] });
    },
  });
}

export function useAcceptChallengeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: AcceptChallengeRequest }) =>
      matchService.acceptChallenge(id, payload),
    successMessage: 'چالش پذیرفته شد؛ مهلت ۱۵ دقیقه‌ای پرداخت فعال است.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
    },
  });
}

export function useRejectChallengeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: RejectChallengeRequest }) =>
      matchService.rejectChallenge(id, payload),
    successMessage: 'چالش رد شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
    },
  });
}

export function usePayMatchShareMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PayMatchShareRequest }) =>
      matchService.payMatchShare(id, payload),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

export function useCreateCasualChallengeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateCasualMatchRequest) => matchService.createCasualChallenge(payload),
    successMessage: 'دعوت مسابقه آنلاین ارسال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', 'my'] });
    },
  });
}

export function useSubmitCasualScoreMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SubmitCasualScoreRequest }) =>
      matchService.submitCasualScore(id, payload),
    successMessage: 'نتیجه ثبت شد و در انتظار تایید حریف است.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
    },
  });
}

export function useConfirmCasualScoreMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, accepted }: { id: string; accepted: boolean }) =>
      matchService.confirmCasualScore(id, accepted),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
    },
  });
}

export function useFileDisputeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload: FileDisputeRequest }) =>
      matchService.fileDispute(id, payload),
    successMessage: 'اعتراض شما ثبت و برای داوری ارسال شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
    },
  });
}

export function useRevengeChallengeMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateRevengeChallengeRequest }) =>
      matchService.createRevengeChallenge(id, payload),
    successMessage: 'چالش دوئل انتقام ارسال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', 'my'] });
    },
  });
}

export function useOperatorRefereeQueueQuery(
  venueId?: string,
  params?: { status?: MatchStatusEnum } & PageableParams,
) {
  return useQuery({
    queryKey: QUERY_KEYS.OPERATOR_REFEREE_QUEUE(venueId ?? '', params as Record<string, unknown>),
    queryFn: () => matchService.getVenueRefereeQueue(venueId!, params),
    enabled: Boolean(venueId),
  });
}

export function useOperatorMatchCheckInMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ matchId, playerId }: { matchId: string; playerId: string }) =>
      matchService.checkInPlayer(matchId, playerId),
    successMessage: 'حضور بازیکن در مسابقه ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'matches'] });
    },
  });
}

export function useOperatorStartMatchMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (matchId: string) => matchService.startMatch(matchId),
    successMessage: 'مسابقه رسمی آغاز شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator', 'matches'] });
    },
  });
}

export function useSubmitOfficialScoreMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SubmitOfficialScoreRequest }) =>
      matchService.submitOfficialScore(id, payload),
    successMessage: 'نتیجه رسمی ثبت و امتیازات ELO محاسبه شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCH_DETAIL(vars.id) });
      void queryClient.invalidateQueries({ queryKey: ['operator', 'matches'] });
    },
  });
}

// ================= TEAMS & TOURNAMENTS =================
export function useTeamsQuery(params?: { query?: string; gameId?: string } & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.TEAMS(params as Record<string, unknown>),
    queryFn: () => teamService.listTeams(params),
  });
}

export function useMyTeamsQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_TEAMS,
    queryFn: () => teamService.getMyTeams(),
    enabled,
  });
}

export function useCreateTeamMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateTeamRequest) => teamService.createTeam(payload),
    successMessage: 'تیم جدید با موفقیت ساخته شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_TEAMS });
      void queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

export function useTournamentsQuery(params?: TournamentFilter & PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.TOURNAMENTS(params as Record<string, unknown>),
    queryFn: () => tournamentService.listTournaments(params),
  });
}

export function useTournamentDetailQuery(id?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.TOURNAMENT_DETAIL(id ?? ''),
    queryFn: () => tournamentService.getTournamentById(id!),
    enabled: Boolean(id),
  });
}

export function useTournamentBracketQuery(id?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.TOURNAMENT_BRACKET(id ?? ''),
    queryFn: () => tournamentService.getBracket(id!),
    enabled: Boolean(id),
  });
}

export function useRegisterTournamentMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: RegisterParticipantRequest }) =>
      tournamentService.registerParticipant(id, payload),
    successMessage: 'ثبت‌نام در تورنمنت با موفقیت انجام شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TOURNAMENT_DETAIL(vars.id) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WALLET });
    },
  });
}

