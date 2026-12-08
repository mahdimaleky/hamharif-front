'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { QUERY_KEYS } from '@/constants';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import {
  useCreateTeamMutation,
  useMyTeamsQuery,
  useTeamsQuery,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { usePagination } from '@/hooks/shared/usePagination';
import { useToast } from '@/providers/ToastProvider';
import { teamService } from '@/services/team.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { PagedResponse, TeamResponse, TeamRoleEnum } from '@/types';

export type TeamsTab = 'MEMBERS' | 'HISTORY' | 'INVITES';

/**
 * M16 — تیم‌ها و کلن‌ها
 */
export function useTeamsPage(initialTeams?: PagedResponse<TeamResponse>) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const pagination = usePagination(0, 10);

  const [activeTab, setActiveTab] = useState<TeamsTab>('MEMBERS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [inviteUserId, setInviteUserId] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRoleEnum>('MEMBER');

  // Create / Edit team form
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamTag, setNewTeamTag] = useState('');
  const [newTeamGameId, setNewTeamGameId] = useState('');
  const [newTeamBio, setNewTeamBio] = useState('');
  const [editTeamName, setEditTeamName] = useState('');
  const [editTeamBio, setEditTeamBio] = useState('');

  const gamesQuery = useGamesQuery();
  const teamsQuery = useTeamsQuery({
    query: searchQuery.trim() || undefined,
    page: pagination.page,
    size: pagination.size,
  });
  const myTeamsQuery = useMyTeamsQuery(Boolean(accessToken));

  const effectiveTeams = teamsQuery.data?.content ?? initialTeams?.content ?? [];
  const myTeams = myTeamsQuery.data ?? [];
  const activeTeam =
    myTeams.find((t) => t.id === selectedTeamId) ??
    effectiveTeams.find((t) => t.id === selectedTeamId) ??
    myTeams[0] ??
    effectiveTeams[0] ??
    null;

  const membersQuery = useQuery({
    queryKey: ['teams', activeTeam?.id ?? '', 'members'],
    queryFn: () => teamService.getTeamMembers(activeTeam!.id),
    enabled: Boolean(activeTeam?.id),
  });

  const createTeamMutation = useCreateTeamMutation();

  const inviteMutation = useDomainMutation({
    mutationFn: ({ teamId, userId, role }: { teamId: string; userId: string; role: TeamRoleEnum }) =>
      teamService.inviteMember(teamId, { userId, role }),
    successMessage: 'دعوت‌نامه برای بازیکن ارسال شد.',
    onSuccess: (_, vars) => {
      setInviteUserId('');
      void queryClient.invalidateQueries({ queryKey: ['teams', vars.teamId, 'members'] });
    },
  });

  const respondInviteMutation = useDomainMutation({
    mutationFn: ({ teamId, accept }: { teamId: string; accept: boolean }) =>
      teamService.respondInvitation(teamId, accept),
    successMessage: 'پاسخ دعوت تیم ثبت شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_TEAMS });
      void queryClient.invalidateQueries({ queryKey: ['teams', vars.teamId, 'members'] });
    },
  });

  const removeMemberMutation = useDomainMutation({
    mutationFn: ({ teamId, memberUserId }: { teamId: string; memberUserId: string }) =>
      teamService.removeMember(teamId, memberUserId),
    successMessage: 'عضو از تیم حذف شد.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ['teams', vars.teamId, 'members'] });
    },
  });

  const leaveTeamMutation = useDomainMutation({
    mutationFn: (teamId: string) => teamService.leaveTeam(teamId),
    successMessage: 'از تیم خارج شدید.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_TEAMS });
    },
  });

  const updateTeamMutation = useDomainMutation({
    mutationFn: ({ teamId, name, bio }: { teamId: string; name?: string; bio?: string }) =>
      teamService.updateTeam(teamId, { name, bio }),
    successMessage: 'مشخصات تیم به‌روزرسانی شد.',
    onSuccess: () => {
      setEditTeamName('');
      setEditTeamBio('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_TEAMS });
      void queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });

  const changeRoleMutation = useDomainMutation({
    mutationFn: ({
      teamId,
      memberUserId,
      role,
    }: {
      teamId: string;
      memberUserId: string;
      role: TeamRoleEnum;
    }) => teamService.changeMemberRole(teamId, memberUserId, { role }),
    successMessage: 'نقش عضو در تیم تغییر یافت.',
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ['teams', vars.teamId, 'members'] });
    },
  });

  const handleCreateTeam = useCallback(async () => {
    if (newTeamName.trim().length < 2 || newTeamTag.trim().length < 2) {
      showToast('نام تیم و تگ تیم (۲ تا ۱۰ کاراکتر لاتین) الزامی است.', { variant: 'warning' });
      return;
    }
    const created = await createTeamMutation.mutateAsync({
      name: newTeamName.trim(),
      tag: newTeamTag.trim().toUpperCase(),
      gameId: newTeamGameId || undefined,
      bio: newTeamBio.trim() || undefined,
    });
    setSelectedTeamId(created.id);
    setNewTeamName('');
    setNewTeamTag('');
    setNewTeamBio('');
  }, [createTeamMutation, newTeamBio, newTeamGameId, newTeamName, newTeamTag, showToast]);

  const handleInviteMember = useCallback(async () => {
    if (!activeTeam || !inviteUserId.trim()) {
      showToast('شناسه کاربر (UUID) را وارد کنید.', { variant: 'warning' });
      return;
    }
    await inviteMutation.mutateAsync({
      teamId: activeTeam.id,
      userId: inviteUserId.trim(),
      role: inviteRole,
    });
  }, [activeTeam, inviteMutation, inviteRole, inviteUserId, showToast]);

  const isCaptain = Boolean(user?.id && activeTeam?.captainId === user.id);

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    games: gamesQuery.data ?? [],
    teams: effectiveTeams,
    myTeams,
    activeTeam,
    setSelectedTeamId,
    members: membersQuery.data ?? [],
    isLoading: teamsQuery.isLoading && !initialTeams,
    isLoadingMembers: membersQuery.isLoading,
    isCaptain,
    inviteUserId,
    setInviteUserId,
    inviteRole,
    setInviteRole,
    isInviting: inviteMutation.isPending,
    handleInviteMember,
    respondInvitation: (teamId: string, accept: boolean) =>
      respondInviteMutation.mutate({ teamId, accept }),
    removeMember: (teamId: string, memberUserId: string) =>
      removeMemberMutation.mutate({ teamId, memberUserId }),
    changeMemberRole: (teamId: string, memberUserId: string, role: TeamRoleEnum) =>
      changeRoleMutation.mutate({ teamId, memberUserId, role }),
    editTeamName,
    setEditTeamName,
    editTeamBio,
    setEditTeamBio,
    isUpdatingTeam: updateTeamMutation.isPending,
    handleUpdateTeam: () => {
      if (!activeTeam) return;
      updateTeamMutation.mutate({
        teamId: activeTeam.id,
        name: editTeamName.trim() || undefined,
        bio: editTeamBio.trim() || undefined,
      });
    },
    leaveTeam: (teamId: string) => leaveTeamMutation.mutate(teamId),
    newTeamName,
    setNewTeamName,
    newTeamTag,
    setNewTeamTag,
    newTeamGameId,
    setNewTeamGameId,
    newTeamBio,
    setNewTeamBio,
    isCreating: createTeamMutation.isPending,
    handleCreateTeam,
    pageNumber: teamsQuery.data?.pageNumber ?? 0,
    totalPages: teamsQuery.data?.totalPages ?? 1,
    isFirst: teamsQuery.data?.isFirst ?? true,
    hasNext: teamsQuery.data?.hasNext ?? false,
    nextPage: pagination.nextPage,
    prevPage: pagination.prevPage,
  };
}

