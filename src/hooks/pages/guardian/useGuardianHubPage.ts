'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useDecideBookingApprovalMutation,
  useGuardianApprovalsQuery,
  useGuardianDashboardQuery,
  useGuardianDigestQuery,
  useLinkMinorMutation,
  useUpdateSafetyControlsMutation,
} from '@/hooks/queries/useGuardianSocialQueries';
import { toEnglishDigits } from '@/lib/utils';
import type {
  GuardianRelationshipResponse,
  RelationshipTypeEnum,
} from '@/types';

export const RELATIONSHIP_TYPE_LABELS: Record<RelationshipTypeEnum, string> = {
  FATHER: 'پدر',
  MOTHER: 'مادر',
  LEGAL_GUARDIAN: 'قیم قانونی',
  OTHER: 'سایر',
};

export function useGuardianHubPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'digest' | 'approvals' | 'safety'>(
    'overview',
  );
  const [selectedRelationshipId, setSelectedRelationshipId] = useState('');

  // Link Minor Form (G01 + X11)
  const [minorMobileOrUsername, setMinorMobileOrUsername] = useState('');
  const [relationshipType, setRelationshipType] = useState<RelationshipTypeEnum>('FATHER');
  const [consentModalRelationship, setConsentModalRelationship] =
    useState<GuardianRelationshipResponse | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  // Safety Controls Draft (G04) - Budget stored cleanly in Toman input, transmitted as IRR
  const [weeklySpendingCapToman, setWeeklySpendingCapToman] = useState('500000');
  const [weeklyPlayTimeMinutesLimit, setWeeklyPlayTimeMinutesLimit] = useState('600');
  const [restrictToFamilyApprovedVenues, setRestrictToFamilyApprovedVenues] = useState(true);
  const [requireGuardianBookingApproval, setRequireGuardianBookingApproval] = useState(true);
  const [realTimeSmsAlertsEnabled, setRealTimeSmsAlertsEnabled] = useState(true);

  // Approval Rejection Note (G03)
  const [rejectingApprovalId, setRejectingApprovalId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const dashboardQuery = useGuardianDashboardQuery();
  const digestQuery = useGuardianDigestQuery();
  const approvalsQuery = useGuardianApprovalsQuery({ page: 0, size: 20 });

  const linkMinorMutation = useLinkMinorMutation();
  const updateSafetyMutation = useUpdateSafetyControlsMutation();
  const decideApprovalMutation = useDecideBookingApprovalMutation();

  const children = useMemo(() => dashboardQuery.data?.children ?? [], [dashboardQuery.data]);
  const effectiveRelationshipId = useMemo(() => {
    if (selectedRelationshipId) return selectedRelationshipId;
    return children[0]?.child.relationshipId ?? '';
  }, [children, selectedRelationshipId]);

  const activeChildSummary = useMemo(
    () =>
      children.find((item) => item.child.relationshipId === effectiveRelationshipId) ??
      children[0] ??
      null,
    [children, effectiveRelationshipId],
  );

  const pendingApprovals = useMemo(() => approvalsQuery.data?.content ?? [], [approvalsQuery.data]);

  const handleLinkMinor = useCallback(async () => {
    setLinkError(null);
    const cleaned = toEnglishDigits(minorMobileOrUsername).trim();
    if (cleaned.length < 3) {
      setLinkError('شماره موبایل یا نام کاربری فرزند را وارد کنید.');
      return;
    }

    const created = await linkMinorMutation.mutateAsync({
      minorMobileOrUsername: cleaned,
      relationshipType,
    });
    setMinorMobileOrUsername('');
    setConsentModalRelationship(created);
  }, [linkMinorMutation, minorMobileOrUsername, relationshipType]);

  const openVerificationForChild = useCallback(() => {
    if (!activeChildSummary) return;
    setConsentModalRelationship({
      id: activeChildSummary.child.relationshipId,
      guardianUserId: dashboardQuery.data?.guardianUserId ?? '',
      guardianDisplayName: 'والد',
      minorUserId: activeChildSummary.child.minorUserId,
      minorDisplayName: activeChildSummary.child.displayName,
      minorUsername: activeChildSummary.child.username,
      minorAge: activeChildSummary.child.age,
      relationshipType: activeChildSummary.child.relationshipType,
      consentStatus: activeChildSummary.child.consentStatus,
      hasPendingKycDocument: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    });
  }, [activeChildSummary, dashboardQuery.data?.guardianUserId]);

  const weeklySpendingCapIrrPreview = useMemo(() => {
    const num = Number(toEnglishDigits(weeklySpendingCapToman));
    return Number.isFinite(num) && num > 0 ? Math.round(num * 10) : 0;
  }, [weeklySpendingCapToman]);

  const handleSaveSafetyControls = useCallback(async () => {
    if (!effectiveRelationshipId) return;
    const playLimit = Number(toEnglishDigits(weeklyPlayTimeMinutesLimit));
    await updateSafetyMutation.mutateAsync({
      relationshipId: effectiveRelationshipId,
      payload: {
        weeklySpendingCapIrr:
          weeklySpendingCapIrrPreview > 0 ? weeklySpendingCapIrrPreview : undefined,
        weeklyPlayTimeMinutesLimit:
          Number.isFinite(playLimit) && playLimit > 0 ? playLimit : undefined,
        restrictToFamilyApprovedVenues,
        requireGuardianBookingApproval,
        realTimeSmsAlertsEnabled,
      },
    });
  }, [
    effectiveRelationshipId,
    realTimeSmsAlertsEnabled,
    requireGuardianBookingApproval,
    restrictToFamilyApprovedVenues,
    updateSafetyMutation,
    weeklyPlayTimeMinutesLimit,
    weeklySpendingCapIrrPreview,
  ]);

  const handleApproveBooking = useCallback(
    async (approvalId: string) => {
      await decideApprovalMutation.mutateAsync({
        approvalId,
        payload: { approved: true },
      });
    },
    [decideApprovalMutation],
  );

  const handleRejectBooking = useCallback(async () => {
    if (!rejectingApprovalId) return;
    await decideApprovalMutation.mutateAsync({
      approvalId: rejectingApprovalId,
      payload: {
        approved: false,
        rejectionReason: rejectionReason.trim() || 'عدم تایید توسط والد / سرپرست',
      },
    });
    setRejectingApprovalId(null);
    setRejectionReason('');
  }, [decideApprovalMutation, rejectingApprovalId, rejectionReason]);

  return {
    activeTab,
    setActiveTab,
    children,
    effectiveRelationshipId,
    setSelectedRelationshipId,
    activeChildSummary,
    digest: digestQuery.data ?? null,
    pendingApprovals,
    isLoading: dashboardQuery.isLoading || digestQuery.isLoading,
    minorMobileOrUsername,
    setMinorMobileOrUsername,
    relationshipType,
    setRelationshipType,
    linkError,
    linkPending: linkMinorMutation.isPending,
    handleLinkMinor,
    consentModalRelationship,
    setConsentModalRelationship,
    openVerificationForChild,
    weeklySpendingCapToman,
    setWeeklySpendingCapToman,
    weeklySpendingCapIrrPreview,
    weeklyPlayTimeMinutesLimit,
    setWeeklyPlayTimeMinutesLimit,
    restrictToFamilyApprovedVenues,
    setRestrictToFamilyApprovedVenues,
    requireGuardianBookingApproval,
    setRequireGuardianBookingApproval,
    realTimeSmsAlertsEnabled,
    setRealTimeSmsAlertsEnabled,
    saveSafetyPending: updateSafetyMutation.isPending,
    handleSaveSafetyControls,
    rejectingApprovalId,
    setRejectingApprovalId,
    rejectionReason,
    setRejectionReason,
    decidePending: decideApprovalMutation.isPending,
    handleApproveBooking,
    handleRejectBooking,
  };
}

