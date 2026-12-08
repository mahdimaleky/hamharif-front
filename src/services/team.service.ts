import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  safePublicGet,
  safePublicPagedGet,
} from './api-client';
import type {
  ChangeMemberRoleRequest,
  CreateTeamRequest,
  InviteTeamMemberRequest,
  PageableParams,
  PagedResponse,
  TeamMemberResponse,
  TeamResponse,
  UpdateTeamRequest,
} from '@/types';

export const teamService = {
  createTeam: (payload: CreateTeamRequest) =>
    apiPost<TeamResponse, CreateTeamRequest>('/teams', payload),

  getTeamById: (teamId: string) =>
    apiGet<TeamResponse>(`/teams/${teamId}`, { allowAnonymousFallback: true }),

  getTeamBySlug: (slug: string) =>
    apiGet<TeamResponse>(`/teams/slug/${encodeURIComponent(slug)}`, {
      allowAnonymousFallback: true,
    }),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  listTeams: (
    params?: { query?: string; gameId?: string } & PageableParams,
  ): Promise<PagedResponse<TeamResponse>> =>
    safePublicPagedGet<TeamResponse>('/teams', { params }),

  updateTeam: (teamId: string, payload: UpdateTeamRequest) =>
    apiPut<TeamResponse, UpdateTeamRequest>(`/teams/${teamId}`, payload),

  inviteMember: (teamId: string, payload: InviteTeamMemberRequest) =>
    apiPost<TeamMemberResponse, InviteTeamMemberRequest>(
      `/teams/${teamId}/invitations`,
      payload,
    ),

  respondInvitation: (teamId: string, accept: boolean) =>
    apiPost<TeamMemberResponse>(`/teams/${teamId}/invitations/respond`, undefined, {
      params: { accept },
    }),

  changeMemberRole: (
    teamId: string,
    memberUserId: string,
    payload: ChangeMemberRoleRequest,
  ) =>
    apiPut<TeamMemberResponse, ChangeMemberRoleRequest>(
      `/teams/${teamId}/members/${memberUserId}/role`,
      payload,
    ),

  removeMember: (teamId: string, memberUserId: string) =>
    apiDelete<void>(`/teams/${teamId}/members/${memberUserId}`),

  leaveTeam: (teamId: string) => apiPost<void>(`/teams/${teamId}/leave`),

  getTeamMembers: (teamId: string) =>
    safePublicGet<TeamMemberResponse[]>(`/teams/${teamId}/members`, []),

  getMyTeams: () => apiGet<TeamResponse[]>('/teams/me'),
};

