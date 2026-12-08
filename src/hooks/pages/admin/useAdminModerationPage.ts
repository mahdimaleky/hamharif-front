'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { QUERY_KEYS, ROUTES } from '@/constants';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { resolveErrorMessage } from '@/lib/utils';
import { guardianService, matchService, storeService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import { deriveAvailableWorkspaces } from '@/stores/workspace';
import type { DisputeResolutionEnum, OrderDisputeResolutionEnum } from '@/types';

export type AdminModerationTab = 'kyc' | 'matches' | 'disputes' | 'claims_stores';

export function useAdminModerationPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = Boolean(
    accessToken && user && deriveAvailableWorkspaces(user).includes('ADMIN'),
  );

  const rawTab = searchParams.get('tab');
  const activeTab: AdminModerationTab =
    rawTab === 'matches' || rawTab === 'disputes' || rawTab === 'claims_stores' ? rawTab : 'kyc';

  const setActiveTab = useCallback(
    (tab: AdminModerationTab) => {
      router.replace(`${pathname}?tab=${tab}`, { scroll: false });
    },
    [pathname, router],
  );

  const [rejectionNote, setRejectionNote] = useState('');
  const [contractVersionIdInput, setContractVersionIdInput] = useState('');

  // A03: Guardian KYC Shredding Queue
  const kycQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_GUARDIAN_KYC({ page: 0, size: 20 }),
    queryFn: () => guardianService.getAdminPendingKyc({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  // A04: Match Verifications, Disputes & Reported Memorials
  const pendingMatchesQuery = useQuery({
    queryKey: ['admin', 'matches', 'pending-verification'],
    queryFn: () => matchService.getAdminPendingVerificationMatches({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });
  const disputesQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_MATCH_DISPUTES({ page: 0, size: 20 }),
    queryFn: () => matchService.getAdminDisputes({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });
  const reportedMemorialsQuery = useQuery({
    queryKey: ['admin', 'matches', 'memorials', 'reported'],
    queryFn: () => matchService.getAdminReportedMemorials({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  // A05: Rank Claims, Stores & Store Escrow Disputes
  const rankClaimsQuery = useQuery({
    queryKey: ['admin', 'matches', 'rank-claims'],
    queryFn: () => matchService.getAdminRankClaims({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });
  const storesQuery = useQuery({
    queryKey: ['admin', 'stores'],
    queryFn: () => storeService.getAdminStores({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });
  const storeDisputesQuery = useQuery({
    queryKey: ['admin', 'stores', 'orders', 'disputed'],
    queryFn: () => storeService.getAdminStoreOrders({ status: 'DISPUTED', page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  // Mutations
  const reviewKycMutation = useDomainMutation({
    mutationFn: ({ relationshipId, approved }: { relationshipId: string; approved: boolean }) =>
      guardianService.reviewAdminKyc(relationshipId, {
        approved,
        rejectionReason: approved ? undefined : rejectionNote.trim() || 'مدرک ناخوانا یا نامعتبر',
      }),
    successMessage: 'ممیزی سرپرستی ثبت و فایل فیزیکی مدرک از سرور امحا شد.',
    onSuccess: () => {
      setRejectionNote('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'guardians', 'kyc'] });
    },
  });

  const verifyMatchMutation = useDomainMutation({
    mutationFn: ({ matchId, approved }: { matchId: string; approved: boolean }) =>
      matchService.verifyAdminMatchResult(matchId, {
        approved,
        rejectionReason: approved ? undefined : 'مغایرت با اسکرین‌شات مدرک',
      }),
    successMessage: 'نتیجه مسابقه بررسی و ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'matches'] });
    },
  });

  const resolveMatchDisputeMutation = useDomainMutation({
    mutationFn: ({
      disputeId,
      resolution,
    }: {
      disputeId: string;
      resolution: DisputeResolutionEnum;
    }) =>
      matchService.resolveAdminDispute(disputeId, {
        resolution,
        resolutionNotes: 'رای نهایی تیم داوری هم‌حریف',
      }),
    successMessage: 'رای داوری پرونده اختلاف مسابقه صادر شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'matches'] });
    },
  });

  const reviewMemorialMutation = useDomainMutation({
    mutationFn: ({
      matchId,
      photoId,
      approved,
    }: {
      matchId: string;
      photoId: string;
      approved: boolean;
    }) =>
      matchService.reviewMemorial(matchId, photoId, {
        approved,
        rejectionReason: approved ? undefined : 'نقض قوانین انتشار یادگاری',
      }),
    successMessage: 'وضعیت عکس یادگاری گزارش‌شده به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'matches', 'memorials'] });
    },
  });

  const reviewRankClaimMutation = useDomainMutation({
    mutationFn: ({ claimId, approved }: { claimId: string; approved: boolean }) =>
      matchService.reviewAdminRankClaim(claimId, {
        status: approved ? 'APPROVED' : 'REJECTED',
        adminNotes: approved ? 'تایید بر اساس مدرک' : 'مدرک کافی نیست',
      }),
    successMessage: 'ادعای رتبه بررسی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'matches', 'rank-claims'] });
    },
  });

  const approveStoreMutation = useDomainMutation({
    mutationFn: (storeId: string) => storeService.approveAdminStore(storeId),
    successMessage: 'فروشگاه تایید و فعال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
    },
  });

  const suspendStoreMutation = useDomainMutation({
    mutationFn: (storeId: string) => storeService.suspendAdminStore(storeId),
    successMessage: 'فروشگاه تعلیق شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
    },
  });

  const verifyStoreContractMutation = useDomainMutation({
    mutationFn: (versionId: string) => storeService.verifyAdminStoreContractVersion(versionId),
    successMessage: 'نسخه قرارداد تجاری فروشگاه تایید شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
    },
  });

  const resolveStoreDisputeMutation = useDomainMutation({
    mutationFn: ({
      orderId,
      resolution,
    }: {
      orderId: string;
      resolution: OrderDisputeResolutionEnum;
    }) =>
      storeService.resolveAdminStoreOrderDispute(orderId, {
        resolution,
        adminNotes:
          resolution === 'REFUND_BUYER'
            ? 'بازگشت کامل وجه امانی به کیف پول خریدار'
            : 'تایید تحویل و آزادسازی سهم فروشنده',
      }),
    successMessage: 'رای امانی اختلاف سفارش اجرا شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stores', 'orders'] });
    },
  });

  const firstError =
    kycQuery.error ??
    pendingMatchesQuery.error ??
    disputesQuery.error ??
    storesQuery.error ??
    null;

  return {
    activeTab,
    setActiveTab,
    activeNavHref: `${ROUTES.ADMIN_HOME}/moderation?tab=${activeTab}`,
    hasLoadError: Boolean(firstError),
    loadErrorMessage: firstError ? resolveErrorMessage(firstError) : null,
    refetchAll: () => {
      void kycQuery.refetch();
      void pendingMatchesQuery.refetch();
      void disputesQuery.refetch();
      void reportedMemorialsQuery.refetch();
      void rankClaimsQuery.refetch();
      void storesQuery.refetch();
      void storeDisputesQuery.refetch();
    },
    rejectionNote,
    setRejectionNote,
    kycList: useMemo(() => kycQuery.data?.content ?? [], [kycQuery.data]),
    pendingMatches: useMemo(
      () => pendingMatchesQuery.data?.content ?? [],
      [pendingMatchesQuery.data],
    ),
    disputes: useMemo(() => disputesQuery.data?.content ?? [], [disputesQuery.data]),
    reportedMemorials: useMemo(
      () => reportedMemorialsQuery.data?.content ?? [],
      [reportedMemorialsQuery.data],
    ),
    rankClaims: useMemo(() => rankClaimsQuery.data?.content ?? [], [rankClaimsQuery.data]),
    stores: useMemo(() => storesQuery.data?.content ?? [], [storesQuery.data]),
    storeDisputes: useMemo(
      () => storeDisputesQuery.data?.content ?? [],
      [storeDisputesQuery.data],
    ),
    isLoading:
      kycQuery.isLoading ||
      pendingMatchesQuery.isLoading ||
      disputesQuery.isLoading ||
      storesQuery.isLoading,
    actionPending:
      reviewKycMutation.isPending ||
      verifyMatchMutation.isPending ||
      resolveMatchDisputeMutation.isPending ||
      reviewMemorialMutation.isPending ||
      reviewRankClaimMutation.isPending ||
      approveStoreMutation.isPending ||
      suspendStoreMutation.isPending ||
      verifyStoreContractMutation.isPending ||
      resolveStoreDisputeMutation.isPending,
    handleReviewKyc: (relationshipId: string, approved: boolean) =>
      reviewKycMutation.mutate({ relationshipId, approved }),
    handleVerifyMatch: (matchId: string, approved: boolean) =>
      verifyMatchMutation.mutate({ matchId, approved }),
    handleResolveMatchDispute: (disputeId: string, resolution: DisputeResolutionEnum) =>
      resolveMatchDisputeMutation.mutate({ disputeId, resolution }),
    handleReviewMemorial: (matchId: string, photoId: string, approved: boolean) =>
      reviewMemorialMutation.mutate({ matchId, photoId, approved }),
    handleReviewRankClaim: (claimId: string, approved: boolean) =>
      reviewRankClaimMutation.mutate({ claimId, approved }),
    handleApproveStore: (storeId: string) => approveStoreMutation.mutate(storeId),
    handleSuspendStore: (storeId: string) => suspendStoreMutation.mutate(storeId),
    contractVersionIdInput,
    setContractVersionIdInput,
    handleVerifyStoreContractVersion: (versionId: string) => {
      if (!versionId.trim()) return;
      verifyStoreContractMutation.mutate(versionId.trim(), {
        onSuccess: () => setContractVersionIdInput(''),
      });
    },
    handleResolveStoreDispute: (orderId: string, resolution: OrderDisputeResolutionEnum) =>
      resolveStoreDisputeMutation.mutate({ orderId, resolution }),
  };
}
