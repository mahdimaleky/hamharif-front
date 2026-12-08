'use client';

import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants';
import { chatService, notificationService, supportService } from '@/services';
import type {
  BlockChatRequest,
  ChatSenderSideEnum,
  CreateTicketRequest,
  InitiateChatRequest,
  PageableParams,
  RateTicketRequest,
  ReplyTicketRequest,
  SendMessageRequest,
} from '@/types';

import { useDomainMutation } from './useDomainMutation';

// ================= NOTIFICATIONS =================
export function useNotificationsQuery(page = 0) {
  return useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS(page),
    queryFn: () => notificationService.listNotifications({ page, size: 20 }),
  });
}

export function useUnreadNotificationsCountQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_UNREAD_COUNT,
    queryFn: () => notificationService.getUnreadCount(),
    enabled,
    staleTime: 60_000,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    successMessage: 'همه اعلان‌ها خوانده‌شده علامت‌گذاری شدند.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

// ================= CHAT (CursorPageResponse + Spring Page) =================
export function useChatConversationsQuery(page = 0, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.CHAT_CONVERSATIONS(page),
    queryFn: () => chatService.getConversations({ page, size: 20 }),
    enabled,
  });
}

export function useChatConversationDetailQuery(conversationId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.CHAT_CONVERSATION_DETAIL(conversationId ?? ''),
    queryFn: () => chatService.getConversationById(conversationId!),
    enabled: Boolean(conversationId),
  });
}

export function useInitiateChatMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: InitiateChatRequest) => chatService.initiateConversation(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
  });
}

export function useMarkChatReadMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (conversationId: string) => chatService.markAsRead(conversationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
  });
}

export function useBlockChatMutation(conversationId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: BlockChatRequest) => chatService.blockConversation(conversationId, payload),
    successMessage: 'وضعیت گفتگو به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
  });
}

export function useChatMessagesCursorQuery(conversationId?: string) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.CHAT_MESSAGES_CURSOR(conversationId ?? ''),
    queryFn: ({ pageParam }) =>
      chatService.getMessagesCursor(conversationId!, {
        before: pageParam,
        limit: 25,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
    enabled: Boolean(conversationId),
  });
}

export function useSendChatMessageMutation(conversationId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: ({
      payload,
      senderSide = 'USER',
    }: {
      payload: SendMessageRequest;
      senderSide?: ChatSenderSideEnum;
    }) => chatService.sendMessage(conversationId, payload, senderSide),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.CHAT_MESSAGES_CURSOR(conversationId),
      });
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
  });
}

// ================= SUPPORT TICKETS =================
export function useMyTicketsQuery(params?: PageableParams, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.MY_TICKETS(params as Record<string, unknown>),
    queryFn: () => supportService.getMyTickets(params),
    enabled,
  });
}

export function useTicketDetailQuery(ticketId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.TICKET_DETAIL(ticketId ?? ''),
    queryFn: () => supportService.getTicketById(ticketId!),
    enabled: Boolean(ticketId),
  });
}

export function useCloseTicketMutation(ticketId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: () => supportService.closeTicket(ticketId),
    successMessage: 'تیکت با موفقیت بسته شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support', 'tickets'] });
    },
  });
}

export function useCreateTicketMutation() {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: CreateTicketRequest) => supportService.createTicket(payload),
    successMessage: 'تیکت پشتیبانی با موفقیت ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support', 'tickets'] });
    },
  });
}

export function useReplyTicketMutation(ticketId: string) {
  const queryClient = useQueryClient();
  return useDomainMutation({
    mutationFn: (payload: ReplyTicketRequest) => supportService.replyTicket(ticketId, payload),
    successMessage: 'پاسخ شما ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support', 'tickets'] });
    },
  });
}

export function useRateTicketMutation(ticketId: string) {
  return useDomainMutation({
    mutationFn: (payload: RateTicketRequest) => supportService.rateTicket(ticketId, payload),
    successMessage: 'امتیاز رضایت شما ثبت شد.',
  });
}

