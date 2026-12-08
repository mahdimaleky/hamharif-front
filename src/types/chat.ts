// ============================================================================
// HAMHARIF (هم‌حریف) — Chat, STOMP WebSocket & Notifications Types
// Derived strictly from ../docs/FRONTEND_API_CONTRACT.md Domains 16, 17 & Sec 4
// ============================================================================

import type { AttachmentResponse } from './common';
import type {
  ChatContextTypeEnum,
  ChatConversationStatusEnum,
  ChatMessageTypeEnum,
  ChatParticipantTypeEnum,
  ChatSenderSideEnum,
  ConversationTypeEnum,
  DevicePlatformEnum,
  NotificationCategoryEnum,
  NotificationReferenceTypeEnum,
} from './enums';

export interface InitiateChatRequest {
  venueId: string;
  contextType?: ChatContextTypeEnum;
  contextReferenceId?: string;
  initialMessage?: string;
}

export interface SendMessageRequest {
  content: string; // @NotBlank, max 2000
  messageType?: ChatMessageTypeEnum;
  attachmentIds?: string[];
}

export interface BlockChatRequest {
  blocked: boolean;
  reason?: string;
}

export interface ChatParticipantResponse {
  id: string;
  conversationId: string;
  participantType: ChatParticipantTypeEnum;
  participantId: string;
  displayName: string;
  unreadCount: number;
  muted: boolean;
  blocked: boolean;
  lastReadAt?: string;
}

export interface ChatConversationResponse {
  id: string;
  conversationType: ConversationTypeEnum;
  uniquenessKey: string;
  userId?: string;
  userDisplayName?: string;
  venueId?: string;
  venueName?: string;
  contextType: ChatContextTypeEnum;
  contextReferenceId?: string;
  status: ChatConversationStatusEnum;
  lastMessagePreview?: string;
  lastMessageAt?: string;
  userUnreadCount: number;
  venueUnreadCount: number;
  myUnreadCount: number;
  createdAt: string;
  participants: ChatParticipantResponse[];
}

export interface ChatMessageResponse {
  id: string;
  conversationId: string;
  senderSide: ChatSenderSideEnum;
  senderUserId: string;
  senderDisplayName: string;
  messageType: ChatMessageTypeEnum;
  content: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
  attachments?: AttachmentResponse[];
}

export interface RegisterDeviceTokenRequest {
  fcmToken: string;
  platform: DevicePlatformEnum;
}

export interface DeviceTokenResponse {
  id: string;
  userId: string;
  fcmToken: string;
  platform: DevicePlatformEnum;
  active: boolean;
  lastUsedAt?: string;
}

export interface NotificationResponse {
  id: string;
  recipientUserId: string;
  title: string;
  body: string;
  category: NotificationCategoryEnum;
  referenceType?: NotificationReferenceTypeEnum;
  referenceId?: string;
  metadata?: Record<string, string>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

