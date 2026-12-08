import {
  apiGet,
  apiGetCursorPage,
  apiGetPaged,
  apiPost,
} from './api-client';
import type {
  BlockChatRequest,
  ChatConversationResponse,
  ChatMessageResponse,
  ChatSenderSideEnum,
  CursorPageResponse,
  InitiateChatRequest,
  PageableParams,
  PagedResponse,
  SendMessageRequest,
} from '@/types';

export const chatService = {
  initiateConversation: (payload: InitiateChatRequest) =>
    apiPost<ChatConversationResponse, InitiateChatRequest>(
      '/chat/conversations/initiate',
      payload,
    ),

  getMatchConversation: (matchId: string) =>
    apiGet<ChatConversationResponse>(`/chat/conversations/match/${matchId}`),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getConversations: (params?: PageableParams): Promise<PagedResponse<ChatConversationResponse>> =>
    apiGetPaged<ChatConversationResponse>('/chat/conversations', { params }),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getVenueConversations: (
    venueId: string,
    params?: PageableParams,
  ): Promise<PagedResponse<ChatConversationResponse>> =>
    apiGetPaged<ChatConversationResponse>(`/chat/conversations/venue/${venueId}`, { params }),

  getConversationById: (id: string) =>
    apiGet<ChatConversationResponse>(`/chat/conversations/${id}`),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getMessagesPage: (
    id: string,
    params?: PageableParams,
  ): Promise<PagedResponse<ChatMessageResponse>> =>
    apiGetPaged<ChatMessageResponse>(`/chat/conversations/${id}/messages`, { params }),

  /**
   * Cursor-based infinite scroll history (`CursorPageResponse<T>`).
   */
  getMessagesCursor: (
    id: string,
    params?: { before?: string; limit?: number },
  ): Promise<CursorPageResponse<ChatMessageResponse>> =>
    apiGetCursorPage<ChatMessageResponse>(`/chat/conversations/${id}/messages/cursor`, {
      params,
    }),

  sendMessage: (
    id: string,
    payload: SendMessageRequest,
    senderSide: ChatSenderSideEnum = 'USER',
  ) =>
    apiPost<ChatMessageResponse, SendMessageRequest>(
      `/chat/conversations/${id}/messages`,
      payload,
      { params: { senderSide } },
    ),

  markAsRead: (id: string) => apiPost<void>(`/chat/conversations/${id}/read`),

  blockConversation: (id: string, payload: BlockChatRequest) =>
    apiPost<ChatConversationResponse, BlockChatRequest>(
      `/chat/conversations/${id}/block`,
      payload,
    ),
};

