import {
  apiDelete,
  apiGet,
  apiPost,
  safePublicPagedGet,
} from './api-client';
import type {
  CreateCommentRequest,
  CreatePostRequest,
  PageableParams,
  PostCommentResponse,
  SocialPostResponse,
} from '@/types';

export const socialService = {
  listPosts: (params?: PageableParams) =>
    safePublicPagedGet<SocialPostResponse>('/social/posts', { params }),

  listUserPosts: (userId: string, params?: PageableParams) =>
    safePublicPagedGet<SocialPostResponse>(`/social/posts/user/${userId}`, { params }),

  listVenuePosts: (venueId: string, params?: PageableParams) =>
    safePublicPagedGet<SocialPostResponse>(`/social/posts/venue/${venueId}`, { params }),

  getPostById: (id: string) =>
    apiGet<SocialPostResponse>(`/social/posts/${id}`, { allowAnonymousFallback: true }),

  createPost: (payload: CreatePostRequest) =>
    apiPost<SocialPostResponse, CreatePostRequest>('/social/posts', payload),

  deletePost: (id: string) => apiDelete<void>(`/social/posts/${id}`),

  toggleLike: (postId: string) =>
    apiPost<{ liked: boolean }>(`/social/posts/${postId}/like`),

  createComment: (postId: string, payload: CreateCommentRequest) =>
    apiPost<PostCommentResponse, CreateCommentRequest>(
      `/social/posts/${postId}/comments`,
      payload,
    ),

  getPostComments: (postId: string, params?: PageableParams) =>
    safePublicPagedGet<PostCommentResponse>(`/social/posts/${postId}/comments`, { params }),
};

