import { apiGet, apiPost, safePublicGet, safePublicPagedGet } from './api-client';
import type {
  CreateTournamentRequest,
  PageableParams,
  RegisterParticipantRequest,
  ScheduleNodeMatchRequest,
  TournamentBracketResponse,
  TournamentFilter,
  TournamentMatchNodeResponse,
  TournamentParticipantResponse,
  TournamentResponse,
  TournamentSummaryResponse,
} from '@/types';

export const tournamentService = {
  // Public Discovery (uses safe fallback for unauthenticated SecurityConfig behavior)
  listTournaments: (params?: TournamentFilter & PageableParams) =>
    safePublicPagedGet<TournamentSummaryResponse>('/tournaments', { params }),

  getTournamentById: (id: string) =>
    apiGet<TournamentResponse>(`/tournaments/${id}`, { allowAnonymousFallback: true }),

  getTournamentBySlug: (slug: string) =>
    apiGet<TournamentResponse>(`/tournaments/slug/${encodeURIComponent(slug)}`, {
      allowAnonymousFallback: true,
    }),

  getBracket: (id: string) =>
    safePublicGet<TournamentBracketResponse | null>(`/tournaments/${id}/bracket`, null),

  getParticipants: (id: string, params?: PageableParams) =>
    safePublicPagedGet<TournamentParticipantResponse>(`/tournaments/${id}/participants`, {
      params,
    }),

  registerParticipant: (id: string, payload?: RegisterParticipantRequest) =>
    apiPost<TournamentParticipantResponse, RegisterParticipantRequest>(
      `/tournaments/${id}/register`,
      payload,
    ),

  // Venue Organizer Endpoints
  createVenueTournament: (venueId: string, payload: CreateTournamentRequest) =>
    apiPost<TournamentResponse, CreateTournamentRequest>(
      `/venues/${venueId}/tournaments`,
      payload,
    ),

  generateVenueBracket: (venueId: string, id: string) =>
    apiPost<TournamentBracketResponse>(`/venues/${venueId}/tournaments/${id}/generate-bracket`),

  linkMatchToNode: (
    venueId: string,
    id: string,
    nodeId: string,
    payload: ScheduleNodeMatchRequest,
  ) =>
    apiPost<TournamentMatchNodeResponse, ScheduleNodeMatchRequest>(
      `/venues/${venueId}/tournaments/${id}/nodes/${nodeId}/link-match`,
      payload,
    ),

  cancelVenueTournament: (venueId: string, id: string, reason?: string) =>
    apiPost<TournamentResponse>(`/venues/${venueId}/tournaments/${id}/cancel`, undefined, {
      params: reason ? { reason } : undefined,
    }),

  // Admin Star League
  createAdminTournament: (payload: CreateTournamentRequest) =>
    apiPost<TournamentResponse, CreateTournamentRequest>('/admin/tournaments', payload),

  generateAdminBracket: (id: string) =>
    apiPost<TournamentBracketResponse>(`/admin/tournaments/${id}/generate-bracket`),

  cancelAdminTournament: (id: string, reason?: string) =>
    apiPost<TournamentResponse>(`/admin/tournaments/${id}/cancel`, undefined, {
      params: reason ? { reason } : undefined,
    }),
};

