'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { guardianService, socialService } from '@/services';
import type {
  BookingApprovalDecisionRequest,
  CreateCommentRequest,
  CreatePostRequest,
  LinkMinorRequest,
  PageableParams,
  UpdateSafetyControlsRequest,
  VerifyConsentRequest,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= GUARDIAN =================
export function useGuardianDashboardQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.GUARDIAN_DASHBOARD,
    queryFn: () => guardianService.getDashboard(),
    enabled,
  });
}

export function useGuardianDigestQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.GUARDIAN_DIGEST,
    queryFn: () => guardianService.getDigest(),
    enabled,
  });
}

export function useGuardianApprovalsQuery(params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.GUARDIAN_APPROVALS(params as Record<string, unknown>),
    queryFn: () => guardianService.getApprovals(params),
  });
}

export function useLinkMinorMutation() {
  return useDomainMutation({
    mutationFn: (payload: LinkMinorRequest) => guardianService.linkMinor(payload),
    successMessage: 'کد تایید به شماره فرزند ارسال شد.',
  });
}

export function useVerifyMinorConsentMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: VerifyConsentRequest) => guardianService.verifyMinorConsent(payload),
    successMessage: 'رضایت پیامکی فرزند تایید شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GUARDIAN_DASHBOARD });
    },
  });
}

export function useAttachGuardianKycMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ relationshipId, attachmentId }: { relationshipId: string; attachmentId: string }) =>
      guardianService.attachKycDocument(relationshipId, attachmentId),
    successMessage: 'مدرک احراز سرپرستی بارگذاری شد و بلافاصله پس از بررسی ادمین از سرور امحا خواهد شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GUARDIAN_DASHBOARD });
    },
  });
}

export function useUpdateSafetyControlsMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({
      relationshipId,
      payload,
    }: {
      relationshipId: string;
      payload: UpdateSafetyControlsRequest;
    }) => guardianService.updateSafetyControls(relationshipId, payload),
    successMessage: 'محدودیت‌های والدین ذخیره شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GUARDIAN_DASHBOARD });
    },
  });
}

export function useDecideBookingApprovalMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({
      approvalId,
      payload,
    }: {
      approvalId: string;
      payload: BookingApprovalDecisionRequest;
    }) => guardianService.decideApproval(approvalId, payload),
    successMessage: 'تصمیم شما درباره درخواست رزرو ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['guardian', 'approvals'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GUARDIAN_DASHBOARD });
    },
  });
}

// ================= SOCIAL FEED =================
export function useSocialPostsQuery(params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.SOCIAL_POSTS(params as Record<string, unknown>),
    queryFn: () => socialService.listPosts(params),
  });
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreatePostRequest) => socialService.createPost(payload),
    successMessage: 'پست در فید جامعه منتشر شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['social', 'posts'] });
    },
  });
}

export function useToggleLikePostMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (postId: string) => socialService.toggleLike(postId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['social', 'posts'] });
    },
  });
}

export function usePostCommentsQuery(postId?: string, params?: PageableParams) {
  return useQuery({
    queryKey: QUERY_KEYS.SOCIAL_POST_COMMENTS(postId ?? '', params as Record<string, unknown>),
    queryFn: () => socialService.getPostComments(postId!, params),
    enabled: Boolean(postId),
  });
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (postId: string) => socialService.deletePost(postId),
    successMessage: 'پست با موفقیت حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['social', 'posts'] });
    },
  });
}

export function useCreatePostCommentMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({ postId, payload }: { postId: string; payload: CreateCommentRequest }) =>
      socialService.createComment(postId, payload),
    successMessage: 'دیدگاه شما ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['social', 'posts'] });
    },
  });
}

