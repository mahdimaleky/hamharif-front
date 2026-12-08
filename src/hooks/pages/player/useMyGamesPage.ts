'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { FEATURE_FLAGS, QUERY_KEYS } from '@/constants';
import {
  useMyGameProfilesQuery,
  useSubmitRankClaimMutation,
  useUpsertGameProfileMutation,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { extractValidationErrors, resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { playerService } from '@/services/player.service';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { GamingPlatformEnum, SkillLevelEnum } from '@/types';

export type MyGamesTab = 'GAMES' | 'ACCOUNTS' | 'DEVICES';

/**
 * M14 — بازی‌ها و تجهیزات من
 * Note: PlayerDevice CRUD is gated behind FEATURE_FLAGS.ENABLE_PERSONAL_DEVICE_CRUD per backend gap note.
 */
export function useMyGamesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const [activeTab, setActiveTab] = useState<MyGamesTab>('GAMES');
  const [selectedGameId, setSelectedGameId] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevelEnum>('INTERMEDIATE');
  const [inGameIdentifier, setInGameIdentifier] = useState('');
  const [primaryRole, setPrimaryRole] = useState('');

  // Platform account form
  const [platform, setPlatform] = useState<GamingPlatformEnum>('STEAM');
  const [platformUsername, setPlatformUsername] = useState('');
  const [isAddingAccount, setIsAddingAccount] = useState(false);

  // Rank claim form
  const [claimedTier, setClaimedTier] = useState('');
  const [claimedDivision, setClaimedDivision] = useState('');
  const [claimedSeason, setClaimedSeason] = useState('');
  const [proofAttachmentId, setProofAttachmentId] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const gamesQuery = useGamesQuery();
  const myProfilesQuery = useMyGameProfilesQuery(Boolean(accessToken));
  const platformAccountsQuery = useQuery({
    queryKey: ['players', 'me', 'platform-accounts'],
    queryFn: () => playerService.getMyPlatformAccounts(),
    enabled: Boolean(accessToken),
  });
  const rankClaimsQuery = useQuery({
    queryKey: QUERY_KEYS.MY_RANK_CLAIMS,
    queryFn: () => playerService.getMyRankClaims(),
    enabled: Boolean(accessToken),
  });

  const upsertProfileMutation = useUpsertGameProfileMutation();
  const submitRankClaimMutation = useSubmitRankClaimMutation();
  const proofUpload = useAttachmentUpload();

  const handleSaveGameProfile = useCallback(async () => {
    setFieldErrors({});
    if (!selectedGameId) {
      setFieldErrors({ gameId: 'لطفاً یک بازی انتخاب کنید.' });
      showToast('لطفاً یک بازی انتخاب کنید.', { variant: 'warning' });
      return;
    }
    try {
      await upsertProfileMutation.mutateAsync({
        gameId: selectedGameId,
        skillLevel,
        inGameIdentifier: inGameIdentifier.trim() || undefined,
        primaryRole: primaryRole.trim() || undefined,
      });
    } catch (err) {
      setFieldErrors(extractValidationErrors(err));
    }
  }, [inGameIdentifier, primaryRole, selectedGameId, showToast, skillLevel, upsertProfileMutation]);

  const handleAddPlatformAccount = useCallback(async () => {
    setFieldErrors({});
    if (!platformUsername.trim()) {
      setFieldErrors({ platformUsername: 'نام کاربری پلتفرم را وارد کنید.' });
      showToast('نام کاربری پلتفرم را وارد کنید.', { variant: 'warning' });
      return;
    }
    setIsAddingAccount(true);
    try {
      await playerService.addPlatformAccount({
        platform,
        platformUsername: platformUsername.trim(),
      });
      setPlatformUsername('');
      showToast('اکانت پلتفرم با موفقیت متصل شد.', { variant: 'success' });
      void queryClient.invalidateQueries({ queryKey: ['players', 'me', 'platform-accounts'] });
    } catch (err) {
      setFieldErrors(extractValidationErrors(err));
      showToast(resolveErrorMessage(err), { variant: 'error' });
    } finally {
      setIsAddingAccount(false);
    }
  }, [platform, platformUsername, queryClient, showToast]);

  const handleUploadRankProof = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const uploaded = await proofUpload.uploadFile({
        file,
        type: 'RANK_CLAIM_PROOF',
      });
      if (uploaded?.id) {
        setProofAttachmentId(uploaded.id);
      }
    },
    [proofUpload],
  );

  const handleSubmitRankClaim = useCallback(async () => {
    setFieldErrors({});
    if (!claimedTier.trim()) {
      setFieldErrors({ claimedTier: 'سطح رنک ادعاشده را وارد کنید.' });
      showToast('سطح رنک ادعاشده را وارد کنید.', { variant: 'warning' });
      return;
    }
    try {
      await submitRankClaimMutation.mutateAsync({
        gameId: selectedGameId || undefined,
        claimedTier: claimedTier.trim(),
        claimedDivision: claimedDivision.trim() || undefined,
        season: claimedSeason.trim() || undefined,
        proofAttachmentId,
      });
      setClaimedTier('');
      setClaimedDivision('');
      setClaimedSeason('');
      setProofAttachmentId(undefined);
      proofUpload.clearUploaded();
    } catch (err) {
      setFieldErrors(extractValidationErrors(err));
    }
  }, [
    claimedDivision,
    claimedSeason,
    claimedTier,
    proofAttachmentId,
    proofUpload,
    selectedGameId,
    showToast,
    submitRankClaimMutation,
  ]);

  const refetchGames = useCallback(() => {
    void gamesQuery.refetch();
  }, [gamesQuery]);

  return {
    activeTab,
    setActiveTab,
    games: gamesQuery.data ?? [],
    isLoadingGames: gamesQuery.isLoading || gamesQuery.isFetching,
    isGamesError: gamesQuery.isError,
    refetchGames,
    profiles: myProfilesQuery.data ?? [],
    platformAccounts: platformAccountsQuery.data ?? [],
    rankClaims: rankClaimsQuery.data ?? [],
    isLoading: myProfilesQuery.isLoading,
    selectedGameId,
    setSelectedGameId,
    skillLevel,
    setSkillLevel,
    inGameIdentifier,
    setInGameIdentifier,
    primaryRole,
    setPrimaryRole,
    isSavingProfile: upsertProfileMutation.isPending,
    handleSaveGameProfile,
    platform,
    setPlatform,
    platformUsername,
    setPlatformUsername,
    isAddingAccount,
    handleAddPlatformAccount,
    claimedTier,
    setClaimedTier,
    claimedDivision,
    setClaimedDivision,
    claimedSeason,
    setClaimedSeason,
    proofAttachmentId,
    isUploadingProof: proofUpload.isUploading,
    isSubmittingClaim: submitRankClaimMutation.isPending,
    handleUploadRankProof,
    handleSubmitRankClaim,
    fieldErrors,
    canManagePersonalDevices: FEATURE_FLAGS.ENABLE_PERSONAL_DEVICE_CRUD,
  };
}

