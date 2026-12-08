'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { ROUTES } from '@/constants';
import {
  useCreatePostCommentMutation,
  useDeletePostMutation,
  usePostCommentsQuery,
  useSocialPostsQuery,
  useToggleLikePostMutation,
} from '@/hooks/queries/useGuardianSocialQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { PagedResponse, SocialPostResponse } from '@/types';

export function useFeedPage(initialPosts?: PagedResponse<SocialPostResponse> | null) {
  const router = useRouter();
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));

  const [page, setPage] = useState(0);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const postsQuery = useSocialPostsQuery({ page, size: 12 });
  const commentsQuery = usePostCommentsQuery(expandedPostId ?? undefined, { page: 0, size: 20 });

  const likeMutation = useToggleLikePostMutation();
  const deleteMutation = useDeletePostMutation();
  const commentMutation = useCreatePostCommentMutation();

  const posts = useMemo(() => {
    const fetched = postsQuery.data?.content;
    if (fetched && fetched.length > 0) return fetched;
    if (page === 0 && initialPosts?.content) return initialPosts.content;
    return fetched ?? [];
  }, [initialPosts, page, postsQuery.data]);

  const totalPages = postsQuery.data?.totalPages ?? initialPosts?.totalPages ?? 1;

  const openCreateModal = useCallback(() => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    setIsCreateModalOpen(true);
  }, [isAuthenticated, router]);

  const handleToggleLike = useCallback(
    async (postId: string) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }
      await likeMutation.mutateAsync(postId);
    },
    [isAuthenticated, likeMutation, router],
  );

  const handleToggleComments = useCallback((postId: string) => {
    setExpandedPostId((prev) => (prev === postId ? null : postId));
    setCommentText('');
  }, []);

  const handleSubmitComment = useCallback(
    async (postId: string) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }
      if (!commentText.trim()) return;
      await commentMutation.mutateAsync({
        postId,
        payload: {
          authorType: 'USER',
          content: commentText.trim(),
        },
      });
      setCommentText('');
    },
    [commentMutation, commentText, isAuthenticated, router],
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      await deleteMutation.mutateAsync(postId);
    },
    [deleteMutation],
  );

  return {
    currentUserId: user?.id,
    isAuthenticated,
    page,
    setPage,
    totalPages,
    posts,
    isLoading: postsQuery.isLoading && !initialPosts,
    expandedPostId,
    comments: commentsQuery.data?.content ?? [],
    commentsLoading: commentsQuery.isLoading,
    commentText,
    setCommentText,
    commentPending: commentMutation.isPending,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal: () => setIsCreateModalOpen(false),
    handleToggleLike,
    handleToggleComments,
    handleSubmitComment,
    handleDeletePost,
  };
}

