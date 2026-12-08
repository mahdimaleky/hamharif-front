'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { useMatchDisputeModal } from '@/hooks/pages/modals/useMatchDisputeModal';
import { useRevengeDuelModal } from '@/hooks/pages/modals/useRevengeDuelModal';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import {
  useAcceptChallengeMutation,
  useConfirmCasualScoreMutation,
  useMatchDetailQuery,
  usePayMatchShareMutation,
  useRejectChallengeMutation,
  useSubmitCasualScoreMutation,
} from '@/hooks/queries/usePlayerMatchQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { resolveErrorMessage, toEnglishDigits } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { chatService } from '@/services/chat.service';
import { matchService } from '@/services/match.service';
import { useAuthSessionStore } from '@/stores/auth-session';

export type MatchDetailTab = 'RESULT' | 'CHAT' | 'PROOFS';

/**
 * M19 & M20 — نتیجه و تأیید مسابقه + برد، انتقام (X09)، اعتراض (X13) و گالری خاطرات
 */
export function useMatchDetailPage(matchId: string) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const user = useAuthSessionStore((s) => s.user);
  const accessToken = useAuthSessionStore((s) => s.accessToken);

  const [activeTab, setActiveTab] = useState<MatchDetailTab>('RESULT');
  const [myScore, setMyScore] = useState('3');
  const [opponentScore, setOpponentScore] = useState('1');
  const [scoreProofAttachmentId, setScoreProofAttachmentId] = useState<string>('');
  const [memorialCaption, setMemorialCaption] = useState('');
  const [isUploadingMemorial, setIsUploadingMemorial] = useState(false);

  const matchQuery = useMatchDetailQuery(matchId);
  const match = matchQuery.data ?? null;

  const storyQuery = useQuery({
    queryKey: ['matches', matchId, 'story'],
    queryFn: () => matchService.getMatchStory(matchId),
    enabled: Boolean(matchId),
  });

  const memorialsQuery = useQuery({
    queryKey: ['matches', matchId, 'memorials'],
    queryFn: () => matchService.getMatchMemorials(matchId),
    enabled: Boolean(matchId),
  });

  const matchChatQuery = useQuery({
    queryKey: ['chat', 'match', matchId],
    queryFn: () => chatService.getMatchConversation(matchId),
    enabled: Boolean(accessToken) && Boolean(matchId),
  });

  const submitScoreMutation = useSubmitCasualScoreMutation();
  const confirmScoreMutation = useConfirmCasualScoreMutation();
  const payShareMutation = usePayMatchShareMutation();
  const acceptOfficialMutation = useAcceptChallengeMutation();
  const rejectOfficialMutation = useRejectChallengeMutation();

  const acceptCasualMutation = useDomainMutation({
    mutationFn: () => matchService.acceptCasualMatch(matchId),
    successMessage: 'دعوت مسابقه آنلاین پذیرفته شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', matchId] });
    },
  });

  const cancelChallengeMutation = useDomainMutation({
    mutationFn: () => matchService.cancelChallenge(matchId),
    successMessage: 'چالش لغو شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', matchId] });
    },
  });

  const forfeitMatchMutation = useDomainMutation({
    mutationFn: () => matchService.forfeitMatch(matchId),
    successMessage: 'انصراف شما از مسابقه ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['matches', matchId] });
    },
  });

  const scoreUpload = useAttachmentUpload();
  const memorialUpload = useAttachmentUpload();

  const revengeModal = useRevengeDuelModal(match);
  const disputeModal = useMatchDisputeModal(matchId);

  const handleUploadScoreProof = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const uploaded = await scoreUpload.uploadFile({
        file,
        type: 'MATCH_SCORE_PROOF',
        entityType: 'MATCH',
        entityId: matchId,
      });
      if (uploaded?.id) {
        setScoreProofAttachmentId(uploaded.id);
      }
    },
    [matchId, scoreUpload],
  );

  const handleSubmitCasualScore = useCallback(async () => {
    if (!scoreProofAttachmentId) {
      showToast('پیوست تصویر نتیجه بازی الزامی است.', { variant: 'warning' });
      return;
    }
    await submitScoreMutation.mutateAsync({
      id: matchId,
      payload: {
        myScore: Number(toEnglishDigits(myScore)) || 0,
        opponentScore: Number(toEnglishDigits(opponentScore)) || 0,
        scoreProofAttachmentId,
      },
    });
  }, [matchId, myScore, opponentScore, scoreProofAttachmentId, showToast, submitScoreMutation]);

  const handleConfirmScore = useCallback(
    async (accepted: boolean) => {
      await confirmScoreMutation.mutateAsync({ id: matchId, accepted });
    },
    [confirmScoreMutation, matchId],
  );

  const handlePayShare = useCallback(
    async (paymentMethod: 'WALLET' | 'PAYMENT_GATEWAY') => {
      const res = await payShareMutation.mutateAsync({
        id: matchId,
        payload: {
          paymentMethod,
          callbackUrl:
            typeof window !== 'undefined'
              ? `${window.location.origin}/checkout/callback`
              : undefined,
        },
      });
      if (res.paymentGatewayUrl && typeof window !== 'undefined') {
        window.location.assign(res.paymentGatewayUrl);
      }
    },
    [matchId, payShareMutation],
  );

  const handleUploadMemorial = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setIsUploadingMemorial(true);
      try {
        const uploaded = await memorialUpload.uploadFile({
          file,
          type: 'MATCH_MEMORIAL',
          entityType: 'MATCH',
          entityId: matchId,
        });
        if (uploaded?.id) {
          await matchService.uploadMemorial(matchId, {
            attachmentId: uploaded.id,
            caption: memorialCaption.trim() || undefined,
          });
          setMemorialCaption('');
          showToast('تصویر یادگاری ثبت شد.', { variant: 'success' });
          void queryClient.invalidateQueries({ queryKey: ['matches', matchId, 'memorials'] });
        }
      } catch (err) {
        showToast(resolveErrorMessage(err), { variant: 'error' });
      } finally {
        setIsUploadingMemorial(false);
      }
    },
    [matchId, memorialCaption, memorialUpload, queryClient, showToast],
  );

  /**
   * Per 01-frontend-architecture-and-ux-guide.md §6.2:
   * Report content button is enabled ONLY on match memorial photos (M20).
   */
  const handleReportMemorial = useCallback(
    async (photoId: string) => {
      try {
        await matchService.reportMemorial(photoId, {
          reason: 'محتوای نامناسب گزارش‌شده توسط کاربر',
        });
        showToast('گزارش تصویر یادگاری برای بررسی ادمین ثبت شد.', { variant: 'success' });
      } catch (err) {
        showToast(resolveErrorMessage(err), { variant: 'error' });
      }
    },
    [showToast],
  );

  const isCompleted =
    match?.status === 'OFFICIALLY_COMPLETED' || match?.status === 'CASUALLY_COMPLETED';
  const isWinner = Boolean(user?.id && match?.winnerId === user.id);
  const isLoser = Boolean(user?.id && match?.winnerId && match.winnerId !== user.id);
  const myParticipant = match?.participants.find((p) => p.userId === user?.id) ?? null;
  const isChallenger = myParticipant?.role === 'CHALLENGER';
  const isDefender = myParticipant?.role === 'DEFENDER';

  const handleAcceptMatch = useCallback(async () => {
    if (!match) return;
    if (match.matchMode === 'ONLINE_CASUAL') {
      await acceptCasualMutation.mutateAsync();
    } else {
      await acceptOfficialMutation.mutateAsync({ id: matchId });
    }
  }, [acceptCasualMutation, acceptOfficialMutation, match, matchId]);

  const handleRejectMatch = useCallback(async () => {
    await rejectOfficialMutation.mutateAsync({
      id: matchId,
      payload: { reason: 'عدم امکان حضور توسط حریف' },
    });
  }, [matchId, rejectOfficialMutation]);

  const handleCancelMatch = useCallback(async () => {
    await cancelChallengeMutation.mutateAsync();
  }, [cancelChallengeMutation]);

  const handleForfeitMatch = useCallback(async () => {
    await forfeitMatchMutation.mutateAsync();
  }, [forfeitMatchMutation]);

  return {
    match,
    story: storyQuery.data ?? null,
    memorials: memorialsQuery.data ?? [],
    matchChat: matchChatQuery.data ?? null,
    isLoading: matchQuery.isLoading,
    activeTab,
    setActiveTab,
    myScore,
    setMyScore,
    opponentScore,
    setOpponentScore,
    scoreProofAttachmentId,
    isUploadingScoreProof: scoreUpload.isUploading,
    isSubmittingScore: submitScoreMutation.isPending,
    isConfirmingScore: confirmScoreMutation.isPending,
    isPayingShare: payShareMutation.isPending,
    memorialCaption,
    setMemorialCaption,
    isUploadingMemorial,
    isCompleted,
    isWinner,
    isLoser,
    isChallenger,
    isDefender,
    isActionPending:
      acceptOfficialMutation.isPending ||
      acceptCasualMutation.isPending ||
      rejectOfficialMutation.isPending ||
      cancelChallengeMutation.isPending ||
      forfeitMatchMutation.isPending,
    handleAcceptMatch,
    handleRejectMatch,
    handleCancelMatch,
    handleForfeitMatch,
    handleUploadScoreProof,
    handleSubmitCasualScore,
    handleConfirmScore,
    handlePayShare,
    handleUploadMemorial,
    handleReportMemorial,
    revengeModal,
    disputeModal,
  };
}

