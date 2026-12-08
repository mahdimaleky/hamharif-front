'use client';

import { useEffect, useState } from 'react';

import { wsClient, type WsConnectionStatus } from '@/services/ws-client';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { ChatMessageResponse } from '@/types';

export function useChatSocket(options?: {
  conversationId?: string;
  onConversationMessage?: (message: ChatMessageResponse) => void;
  onPersonalMessage?: (message: ChatMessageResponse) => void;
  onUnreadCount?: (count: number) => void;
}) {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const [status, setStatus] = useState<WsConnectionStatus>(() => wsClient.getStatus());

  useEffect(() => {
    const unsubscribeStatus = wsClient.onStatusChange(setStatus);
    if (accessToken) {
      wsClient.connect();
    } else {
      wsClient.disconnect();
    }
    return () => {
      unsubscribeStatus();
    };
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !options?.conversationId || !options?.onConversationMessage) return;
    return wsClient.subscribeToConversation(
      options.conversationId,
      options.onConversationMessage,
    );
  }, [accessToken, options?.conversationId, options?.onConversationMessage]);

  useEffect(() => {
    if (!accessToken || !options?.onPersonalMessage) return;
    return wsClient.subscribeToPersonalQueue(options.onPersonalMessage);
  }, [accessToken, options?.onPersonalMessage]);

  useEffect(() => {
    if (!accessToken || !options?.onUnreadCount) return;
    return wsClient.subscribeToUnreadCount(options.onUnreadCount);
  }, [accessToken, options?.onUnreadCount]);

  return { status };
}

