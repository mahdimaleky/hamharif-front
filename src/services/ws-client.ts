import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

import { useAuthSessionStore } from '@/stores/auth-session';
import type { ChatMessageResponse } from '@/types';

// ============================================================================
// WebSocket / STOMP Client (`/ws/chat`)
// Derived strictly from ../docs/FRONTEND_API_CONTRACT.md Section 4
// Note: Outbound chat messages MUST be sent via REST:
//       POST /api/v1/chat/conversations/{id}/messages
// ============================================================================

export type WsConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export interface SubscriptionEntry {
  id: string;
  destination: string;
  callback: (message: IMessage) => void;
  stompSub?: StompSubscription;
}

const WS_ENDPOINT_URL =
  process.env.NEXT_PUBLIC_WS_URL?.replace(/\/+$/, '') || 'http://localhost:8080/ws/chat';

class ChatWsClient {
  private client: Client | null = null;
  private status: WsConnectionStatus = 'DISCONNECTED';
  private subscriptions = new Map<string, SubscriptionEntry>();
  private statusListeners = new Set<(status: WsConnectionStatus) => void>();
  private subCounter = 0;

  private setStatus(next: WsConnectionStatus): void {
    this.status = next;
    this.statusListeners.forEach((listener) => listener(next));
  }

  public getStatus(): WsConnectionStatus {
    return this.status;
  }

  public onStatusChange(listener: (status: WsConnectionStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public connect(): void {
    if (typeof window === 'undefined') return;

    const accessToken = useAuthSessionStore.getState().accessToken;
    if (!accessToken) {
      return;
    }

    if (this.client?.active) {
      return;
    }

    this.setStatus('CONNECTING');

    const isRawWebSocket =
      WS_ENDPOINT_URL.startsWith('ws://') || WS_ENDPOINT_URL.startsWith('wss://');

    const stompClient = new Client({
      ...(isRawWebSocket
        ? { brokerURL: WS_ENDPOINT_URL }
        : { webSocketFactory: () => new SockJS(WS_ENDPOINT_URL) }),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      beforeConnect: () => {
        const latestToken = useAuthSessionStore.getState().accessToken;
        if (!latestToken) {
          void stompClient.deactivate();
          return;
        }
        stompClient.connectHeaders = {
          Authorization: `Bearer ${latestToken}`,
          token: latestToken,
        };
      },
      onConnect: () => {
        this.setStatus('CONNECTED');
        this.resubscribeAll();
      },
      onDisconnect: () => {
        this.setStatus('DISCONNECTED');
      },
      onStompError: () => {
        this.setStatus('ERROR');
      },
      onWebSocketError: () => {
        this.setStatus('ERROR');
      },
      onWebSocketClose: () => {
        if (this.status === 'CONNECTED') {
          this.setStatus('DISCONNECTED');
        }
      },
    });

    this.client = stompClient;
    stompClient.activate();
  }

  public disconnect(): void {
    this.subscriptions.forEach((entry) => {
      entry.stompSub?.unsubscribe();
      entry.stompSub = undefined;
    });
    if (this.client) {
      void this.client.deactivate();
      this.client = null;
    }
    this.setStatus('DISCONNECTED');
  }

  private resubscribeAll(): void {
    if (!this.client?.connected) return;

    this.subscriptions.forEach((entry) => {
      entry.stompSub?.unsubscribe();
      entry.stompSub = this.client!.subscribe(entry.destination, entry.callback);
    });
  }

  public subscribe(destination: string, callback: (message: IMessage) => void): () => void {
    const id = `sub-${++this.subCounter}`;
    const entry: SubscriptionEntry = { id, destination, callback };

    if (this.client?.connected) {
      entry.stompSub = this.client.subscribe(destination, callback);
    }

    this.subscriptions.set(id, entry);

    return () => {
      const existing = this.subscriptions.get(id);
      if (existing) {
        existing.stompSub?.unsubscribe();
        this.subscriptions.delete(id);
      }
    };
  }

  /**
   * Subscribe to `/topic/chat.{conversationId}` for real-time messages in an open room.
   */
  public subscribeToConversation(
    conversationId: string,
    onMessage: (message: ChatMessageResponse) => void,
  ): () => void {
    return this.subscribe(`/topic/chat.${conversationId}`, (frame) => {
      try {
        const parsed = JSON.parse(frame.body) as ChatMessageResponse;
        onMessage(parsed);
      } catch {
        // Ignore malformed STOMP frames
      }
    });
  }

  /**
   * Subscribe to `/user/queue/chat` for direct user-targeted messages across conversations.
   */
  public subscribeToPersonalQueue(
    onMessage: (message: ChatMessageResponse) => void,
  ): () => void {
    return this.subscribe('/user/queue/chat', (frame) => {
      try {
        const parsed = JSON.parse(frame.body) as ChatMessageResponse;
        onMessage(parsed);
      } catch {
        // Ignore malformed STOMP frames
      }
    });
  }

  /**
   * Subscribe to `/user/queue/unread` for live total unread badge count updates.
   */
  public subscribeToUnreadCount(onUnreadCount: (count: number) => void): () => void {
    return this.subscribe('/user/queue/unread', (frame) => {
      const numeric = Number(frame.body);
      if (!Number.isNaN(numeric)) {
        onUnreadCount(numeric);
      }
    });
  }
}

export const wsClient = new ChatWsClient();

