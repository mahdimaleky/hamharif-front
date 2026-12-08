import { apiGet, apiGetPaged, apiPost, apiPut } from './api-client';
import type {
  BookingApprovalDecisionRequest,
  BookingApprovalResponse,
  GuardianDashboardResponse,
  GuardianRelationshipResponse,
  HealthyPlayDigestResponse,
  KycReviewSummaryResponse,
  LinkMinorRequest,
  MinorSafetySettingsResponse,
  PageableParams,
  ReviewKycRequest,
  UpdateSafetyControlsRequest,
  VerifyConsentRequest,
} from '@/types';

export const guardianService = {
  linkMinor: (payload: LinkMinorRequest) =>
    apiPost<GuardianRelationshipResponse, LinkMinorRequest>('/guardians/minors/link', payload),

  verifyMinorConsent: (payload: VerifyConsentRequest) =>
    apiPost<GuardianRelationshipResponse, VerifyConsentRequest>(
      '/guardians/minors/verify-consent',
      payload,
    ),

  attachKycDocument: (relationshipId: string, attachmentId: string) =>
    apiPost<GuardianRelationshipResponse>(
      `/guardians/minors/${relationshipId}/kyc-document`,
      undefined,
      { params: { attachmentId } },
    ),

  updateSafetyControls: (relationshipId: string, payload: UpdateSafetyControlsRequest) =>
    apiPut<MinorSafetySettingsResponse, UpdateSafetyControlsRequest>(
      `/guardians/minors/${relationshipId}/safety-controls`,
      payload,
    ),

  getDashboard: () => apiGet<GuardianDashboardResponse>('/guardians/dashboard'),

  getDigest: () => apiGet<HealthyPlayDigestResponse>('/guardians/digest'),

  getApprovals: (params?: PageableParams) =>
    apiGetPaged<BookingApprovalResponse>('/guardians/approvals', { params }),

  decideApproval: (approvalId: string, payload: BookingApprovalDecisionRequest) =>
    apiPost<BookingApprovalResponse, BookingApprovalDecisionRequest>(
      `/guardians/approvals/${approvalId}/decide`,
      payload,
    ),

  getMinorSafetyLimits: () => apiGet<MinorSafetySettingsResponse>('/minors/safety-limits'),

  // Admin Guardian KYC Review
  getAdminPendingKyc: (params?: PageableParams) =>
    apiGetPaged<KycReviewSummaryResponse>('/admin/guardians/kyc/pending', { params }),

  getAdminKycDetail: (relationshipId: string) =>
    apiGet<KycReviewSummaryResponse>(`/admin/guardians/kyc/${relationshipId}`),

  reviewAdminKyc: (relationshipId: string, payload: ReviewKycRequest) =>
    apiPost<GuardianRelationshipResponse, ReviewKycRequest>(
      `/admin/guardians/kyc/${relationshipId}/review`,
      payload,
    ),
};

