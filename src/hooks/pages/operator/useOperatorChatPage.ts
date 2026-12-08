'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { detectBlockedChatContent } from '@/hooks/pages/chat/useChatPage';
import {
  useBlockChatMutation,
  useChatMessagesCursorQuery,
  useMarkChatReadMutation,
  useSendChatMessageMutation,
} from '@/hooks/queries/useNotificationSupportQueries';
import { useChatSocket } from '@/hooks/shared/useChatSocket';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { chatService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { ChatMessageResponse } from '@/types';

/**
 * O05 — صندوق گفتگوی زنده شعبه برای پاسخگویی اپراتور با نقش VENUE
 */
export function useOperatorChatPage() {
  const queryClient = useQueryClient();
  const user = useAuthSessionStore((s) => s.user);
  const { activeVenueId, activeVenue } = useWorkspace();

  const [selectedConversationId, setSelectedConversationId] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [guardError, setGuardError] = useState<string | null>(null);
  const [liveMessages, setLiveMessages] = useState<ChatMessageResponse[]>([]);

  const conversationsQuery = useQuery({
    queryKey: ['chat', 'venue', activeVenueId ?? ''],
    queryFn: () => chatService.getVenueConversations(activeVenueId!, { page: 0, size: 25 }),
    enabled: Boolean(activeVenueId),
  });

  const conversations = useMemo(
    () => conversationsQuery.data?.content ?? [],
    [conversationsQuery.data],
  );

  const activeConversationId = useMemo(() => {
    if (selectedConversationId && conversations.some((c) => c.id === selectedConversationId)) {
      return selectedConversationId;
    }
    return conversations[0]?.id ?? '';
  }, [conversations, selectedConversationId]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [activeConversationId, conversations],
  );

  const cursorQuery = useChatMessagesCursorQuery(activeConversationId || undefined);
  const sendMutation = useSendChatMessageMutation(activeConversationId);
  const markReadMutation = useMarkChatReadMutation();
  const blockMutation = useBlockChatMutation(activeConversationId);

  const isReadOnly = Boolean(
    activeConversation &&
      (activeConversation.status === 'READ_ONLY' ||
        activeConversation.status === 'CLOSED' ||
        activeConversation.status.startsWith('BLOCKED')),
  );

  const handleConversationMessage = useCallback(
    (incoming: ChatMessageResponse) => {
      if (incoming.conversationId !== activeConversationId) return;
      setLiveMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
      );
      void queryClient.invalidateQueries({ queryKey: ['chat', 'venue', activeVenueId ?? ''] });
    },
    [activeConversationId, activeVenueId, queryClient],
  );

  const { status: wsStatus } = useChatSocket({
    conversationId: activeConversationId || undefined,
    onConversationMessage: handleConversationMessage,
  });

  useEffect(() => {
    if (!activeConversationId) return;
    if ((activeConversation?.venueUnreadCount ?? 0) > 0) {
      markReadMutation.mutate(activeConversationId);
    }
  }, [activeConversation?.venueUnreadCount, activeConversationId, markReadMutation]);

  const messages = useMemo(() => {
    const pages = cursorQuery.data?.pages ?? [];
    const cursorItems = [...pages].reverse().flatMap((page) => page.items);
    const mergedMap = new Map<string, ChatMessageResponse>();
    for (const msg of cursorItems) mergedMap.set(msg.id, msg);
    for (const msg of liveMessages) {
      if (msg.conversationId === activeConversationId) mergedMap.set(msg.id, msg);
    }
    return Array.from(mergedMap.values()).sort(
      (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
    );
  }, [activeConversationId, cursorQuery.data?.pages, liveMessages]);

  const handleSendVenueReply = useCallback(async () => {
    if (!activeConversationId || isReadOnly) return;
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    const blockedReason = detectBlockedChatContent(trimmed);
    if (blockedReason) {
      setGuardError(blockedReason);
      return;
    }

    setGuardError(null);
    const sent = await sendMutation.mutateAsync({
      payload: { content: trimmed, messageType: 'TEXT' },
      senderSide: 'VENUE',
    });
    setLiveMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    setMessageInput('');
  }, [activeConversationId, isReadOnly, messageInput, sendMutation]);

  const handleToggleBlock = useCallback(async () => {
    if (!activeConversation) return;
    const currentlyBlocked = activeConversation.status.startsWith('BLOCKED');
    await blockMutation.mutateAsync({
      blocked: !currentlyBlocked,
      reason: !currentlyBlocked ? 'مسدودسازی توسط اپراتور شعبه' : undefined,
    });
    void queryClient.invalidateQueries({ queryKey: ['chat', 'venue', activeVenueId ?? ''] });
  }, [activeConversation, activeVenueId, blockMutation, queryClient]);

  return {
    currentUserId: user?.id,
    activeVenueId,
    activeVenue,
    wsStatus,
    conversations,
    isLoading: conversationsQuery.isLoading,
    activeConversationId,
    activeConversation,
    isReadOnly,
    messages,
    hasOlderMessages: Boolean(cursorQuery.hasNextPage),
    isFetchingOlder: cursorQuery.isFetchingNextPage,
    fetchOlderMessages: () => void cursorQuery.fetchNextPage(),
    messageInput,
    setMessageInput: (val: string) => {
      setMessageInput(val);
      if (guardError) setGuardError(null);
    },
    guardError,
    isSending: sendMutation.isPending,
    blockPending: blockMutation.isPending,
    handleSelectConversation: (id: string) => {
      setSelectedConversationId(id);
      setLiveMessages([]);
      setGuardError(null);
    },
    handleSendVenueReply,
    handleToggleBlock,
  };
}

