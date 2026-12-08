'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  useChatConversationDetailQuery,
  useChatConversationsQuery,
  useChatMessagesCursorQuery,
  useMarkChatReadMutation,
  useSendChatMessageMutation,
} from '@/hooks/queries/useNotificationSupportQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { useChatSocket } from '@/hooks/shared/useChatSocket';
import { toEnglishDigits } from '@/lib/utils';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { ChatConversationResponse, ChatMessageResponse } from '@/types';

const GUARD_PATTERNS = [
  {
    label: 'شماره کارت بانکی',
    regex: /(?:\d[\s-]?){16}/,
  },
  {
    label: 'شماره شبا (IR)',
    regex: /IR[\s-]?\d{20,26}/i,
  },
  {
    label: 'لینک یا آدرس وب',
    regex: /(?:https?:\/\/|www\.|t\.me\/|wa\.me\/|instagram\.com\/)/i,
  },
  {
    label: 'شماره تماس مستقیم',
    regex: /(?:\+98|0098|0)?9\d{9}/,
  },
] as const;

export function detectBlockedChatContent(rawText: string): string | null {
  const normalized = toEnglishDigits(rawText);
  for (const rule of GUARD_PATTERNS) {
    if (rule.regex.test(normalized)) {
      return `گارد امنیت محتوا: ارسال ${rule.label} در چت برای جلوگیری از کلاهبرداری مسدود است.`;
    }
  }
  return null;
}

export function useChatPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));

  const queryConversationId =
    searchParams.get('conversationId') ?? searchParams.get('conversation') ?? '';
  const [selectedConversationId, setSelectedConversationId] = useState(queryConversationId);
  const [messageInput, setMessageInput] = useState('');
  const [guardError, setGuardError] = useState<string | null>(null);
  const [liveMessages, setLiveMessages] = useState<ChatMessageResponse[]>([]);
  const [pendingAttachmentId, setPendingAttachmentId] = useState<string | null>(null);

  const conversationsQuery = useChatConversationsQuery(0, isAuthenticated);
  const conversations = useMemo(
    () => conversationsQuery.data?.content ?? [],
    [conversationsQuery.data],
  );

  const activeConversationId = useMemo(() => {
    if (selectedConversationId) return selectedConversationId;
    if (queryConversationId) return queryConversationId;
    return conversations[0]?.id ?? '';
  }, [conversations, queryConversationId, selectedConversationId]);

  const detailQuery = useChatConversationDetailQuery(activeConversationId || undefined);
  const activeConversation: ChatConversationResponse | null = useMemo(() => {
    if (detailQuery.data) return detailQuery.data;
    return conversations.find((c) => c.id === activeConversationId) ?? null;
  }, [activeConversationId, conversations, detailQuery.data]);

  const cursorQuery = useChatMessagesCursorQuery(activeConversationId || undefined);
  const sendMutation = useSendChatMessageMutation(activeConversationId);
  const markReadMutation = useMarkChatReadMutation();
  const attachmentUpload = useAttachmentUpload();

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
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
    [activeConversationId, queryClient],
  );

  const handlePersonalMessage = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
  }, [queryClient]);

  const { status: wsStatus } = useChatSocket({
    conversationId: activeConversationId || undefined,
    onConversationMessage: handleConversationMessage,
    onPersonalMessage: handlePersonalMessage,
  });

  useEffect(() => {
    if (!activeConversationId || !isAuthenticated) return;
    if ((activeConversation?.myUnreadCount ?? 0) > 0) {
      markReadMutation.mutate(activeConversationId);
    }
  }, [activeConversation?.myUnreadCount, activeConversationId, isAuthenticated, markReadMutation]);

  const messages = useMemo(() => {
    const pages = cursorQuery.data?.pages ?? [];
    const cursorItems = [...pages].reverse().flatMap((page) => page.items);
    const mergedMap = new Map<string, ChatMessageResponse>();
    for (const msg of cursorItems) {
      mergedMap.set(msg.id, msg);
    }
    for (const msg of liveMessages) {
      if (msg.conversationId === activeConversationId) {
        mergedMap.set(msg.id, msg);
      }
    }
    return Array.from(mergedMap.values()).sort(
      (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
    );
  }, [activeConversationId, cursorQuery.data?.pages, liveMessages]);

  const handleSelectConversation = useCallback((id: string) => {
    setSelectedConversationId(id);
    setLiveMessages([]);
    setGuardError(null);
    setPendingAttachmentId(null);
  }, []);

  const handleUploadImage = useCallback(
    async (file: File) => {
      const uploaded = await attachmentUpload.uploadFile({
        file,
        type: 'IMAGE',
        entityType: 'CHAT_MESSAGE',
      });
      if (uploaded?.id) {
        setPendingAttachmentId(uploaded.id);
      }
    },
    [attachmentUpload],
  );

  const handleSendMessage = useCallback(async () => {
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
      payload: {
        content: trimmed,
        messageType: pendingAttachmentId ? 'IMAGE' : 'TEXT',
        attachmentIds: pendingAttachmentId ? [pendingAttachmentId] : undefined,
      },
      senderSide: 'USER',
    });

    setLiveMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    setMessageInput('');
    setPendingAttachmentId(null);
  }, [activeConversationId, isReadOnly, messageInput, pendingAttachmentId, sendMutation]);

  return {
    currentUserId: user?.id,
    isAuthenticated,
    wsStatus,
    conversations,
    conversationsLoading: conversationsQuery.isLoading,
    activeConversationId,
    activeConversation,
    isReadOnly,
    messages,
    messagesLoading: cursorQuery.isLoading,
    hasOlderMessages: Boolean(cursorQuery.hasNextPage),
    isFetchingOlder: cursorQuery.isFetchingNextPage,
    fetchOlderMessages: () => void cursorQuery.fetchNextPage(),
    messageInput,
    setMessageInput: (val: string) => {
      setMessageInput(val);
      if (guardError) setGuardError(null);
    },
    guardError,
    pendingAttachmentId,
    clearPendingAttachment: () => setPendingAttachmentId(null),
    isUploading: attachmentUpload.isUploading,
    isSending: sendMutation.isPending,
    handleSelectConversation,
    handleUploadImage,
    handleSendMessage,
  };
}
