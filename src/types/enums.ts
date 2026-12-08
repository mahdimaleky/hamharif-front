// ============================================================================
// HAMHARIF (هم‌حریف) — Complete Domain Enums
// Derived strictly from ../docs/FRONTEND_API_CONTRACT.md Section 2.1
// ============================================================================

// ================= IDENTITY & GUARDIAN =================
export type UserRoleEnum =
  | 'ROLE_PLAYER'
  | 'ROLE_GUARDIAN'
  | 'ROLE_VENUE_OPERATOR'
  | 'ROLE_VENUE_OWNER'
  | 'ROLE_ADMIN';

export type UserStatusEnum = 'ACTIVE' | 'BLOCKED' | 'PENDING_VERIFICATION';
export type ReferralRewardStatusEnum = 'PENDING' | 'GRANTED' | 'REVOKED' | 'EXPIRED';
export type RelationshipTypeEnum = 'FATHER' | 'MOTHER' | 'LEGAL_GUARDIAN' | 'OTHER';
export type ConsentStatusEnum =
  | 'PENDING_OTP'
  | 'PENDING_KYC_DOCUMENT'
  | 'PENDING_ADMIN_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'REVOKED';
export type GuardianApprovalStatusEnum = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

// ================= COMMON, ATTACHMENTS, GAME & CMS CONFIG =================
export type AttachmentStatusEnum =
  | 'PENDING'
  | 'ACTIVE'
  | 'PENDING_ATTACHMENT'
  | 'PENDING_REVIEW'
  | 'ARCHIVED'
  | 'REJECTED'
  | 'DELETED';
export type FileAccessLevelEnum = 'PUBLIC' | 'PROTECTED' | 'PRIVATE';
export type MimeTypeEnum =
  | 'IMAGE_JPEG'
  | 'IMAGE_PNG'
  | 'IMAGE_WEBP'
  | 'IMAGE_GIF'
  | 'IMAGE_SVG'
  | 'APPLICATION_PDF'
  | 'VIDEO_MP4'
  | 'VIDEO_WEBM'
  | 'APPLICATION_ZIP'
  | 'APPLICATION_OCTET_STREAM';

export type AttachmentTypeEnum =
  | 'USER_AVATAR'
  | 'PLAYER_AVATAR'
  | 'VENUE_COVER'
  | 'VENUE_GALLERY'
  | 'VENUE_LOGO'
  | 'TEAM_LOGO'
  | 'TEAM_BANNER'
  | 'GAME_COVER'
  | 'GAME_BANNER'
  | 'RANK_CLAIM_PROOF'
  | 'MATCH_STORY_CARD'
  | 'MATCH_DISPUTE_PROOF'
  | 'TICKET_ATTACHMENT'
  | 'IMAGE'
  | 'VIDEO'
  | 'DOCUMENT'
  | 'ARCHIVE'
  | 'MATCH_SCORE_PROOF'
  | 'SOCIAL_POST_MEDIA'
  | 'LOYALTY_REWARD_IMAGE'
  | 'GUARDIAN_KYC_DOCUMENT'
  | 'EVENT_COVER'
  | 'EVENT_GALLERY'
  | 'MATCH_MEMORIAL'
  | 'TOURNAMENT_COVER'
  | 'TOURNAMENT_BANNER'
  | 'CONTRACT_SIGNED_DOCUMENT'
  | 'SETTLEMENT_PAYOUT_RECEIPT'
  | 'OTHER';

export type EntityTypeEnum =
  | 'USER'
  | 'PLAYER'
  | 'PLAYER_PASSPORT'
  | 'PLAYER_GAME_PROFILE'
  | 'TITLE_HOLDING'
  | 'VENUE'
  | 'VENUE_RESOURCE'
  | 'TEAM'
  | 'MATCH'
  | 'MATCH_DISPUTE'
  | 'RANK_CLAIM'
  | 'GAME'
  | 'TICKET'
  | 'TICKET_MESSAGE'
  | 'CHAT_MESSAGE'
  | 'AD_BANNER'
  | 'LANDING_SECTION'
  | 'SOCIAL_POST'
  | 'LOYALTY_REWARD'
  | 'LOYALTY_RAFFLE'
  | 'GUARDIAN_RELATIONSHIP'
  | 'SPECTATOR_EVENT'
  | 'SPECTATOR_TICKET'
  | 'MATCH_MEMORIAL'
  | 'TOURNAMENT'
  | 'TOURNAMENT_PARTICIPANT'
  | 'QUEST'
  | 'VENUE_CONTRACT_VERSION'
  | 'SETTLEMENT_REQUEST'
  | 'STORE'
  | 'STORE_CONTRACT_VERSION'
  | 'PRODUCT'
  | 'STORE_ORDER'
  | 'ORDER_DELIVERY_PROOF'
  | 'VERIFIED_COLLECTION';

export type AttributeDataTypeEnum = 'STRING' | 'NUMBER' | 'BOOLEAN' | 'SELECT';

export type EquipmentTypeEnum =
  | 'PC'
  | 'PS5'
  | 'PS4'
  | 'XBOX_SERIES'
  | 'XBOX_ONE'
  | 'NINTENDO_SWITCH'
  | 'VR_HEADSET'
  | 'RACING_SIMULATOR'
  | 'MOBILE_TABLET'
  | 'BILLIARD_TABLE'
  | 'SNOOKER_TABLE'
  | 'FOOSBALL_TABLE'
  | 'AIR_HOCKEY_TABLE'
  | 'CHESS_BOARD'
  | 'PING_PONG_TABLE'
  | 'BOARD_GAME_TABLE'
  | 'BOWLING_LANE'
  | 'FUTSAL_PITCH'
  | 'FOOTBALL_TURF'
  | 'BASKETBALL_COURT'
  | 'VOLLEYBALL_COURT'
  | 'PADEL_COURT'
  | 'GOLF_SIMULATOR'
  | 'KARTING_TRACK'
  | 'ESCAPE_ROOM'
  | 'DARTS_LANE'
  | 'PHYSICAL_OTHER';

export type GameCategoryEnum =
  | 'DIGITAL_VIDEO_GAME'
  | 'PHYSICAL_SPORT'
  | 'TABLETOP_BOARD_GAME'
  | 'VR_EXPERIENCE'
  | 'HYBRID';

export type GameGenreEnum =
  | 'ACTION'
  | 'SPORTS'
  | 'RACING'
  | 'SHOOTER'
  | 'FIGHTING'
  | 'STRATEGY'
  | 'RPG'
  | 'ADVENTURE'
  | 'SIMULATION'
  | 'PUZZLE'
  | 'BOARD_GAME'
  | 'CARD_GAME'
  | 'CHESS'
  | 'FUTSAL'
  | 'FOOTBALL'
  | 'VOLLEYBALL'
  | 'BASKETBALL'
  | 'BILLIARDS'
  | 'BOWLING'
  | 'TABLE_TENNIS'
  | 'ESCAPE_ROOM'
  | 'VR_EXPERIENCE'
  | 'OTHER';

export type ConfigCategoryEnum = 'BOOKING' | 'MATCH' | 'LOYALTY' | 'BILLING' | 'SYSTEM';
export type ConfigValueTypeEnum = 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'STRING' | 'JSON';
export type SitemapTypeEnum = 'STATIC' | 'VENUES' | 'CITIES_CATEGORIES' | 'EVENTS_TOURNAMENTS';

// ================= VENUE & CONTRACTS =================
export type VenueStatusEnum = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';
export type VenueCategoryEnum =
  | 'GAMING_LOUNGE'
  | 'SPORTS_COMPLEX'
  | 'BILLIARD_CLUB'
  | 'BOARD_GAME_CAFE'
  | 'RECREATION_CENTER'
  | 'ESPORTS_ARENA'
  | 'OTHER';
export type VenueAmenityEnum =
  | 'WIFI'
  | 'PARKING'
  | 'CAFE_BUFFET'
  | 'VIP_ROOM'
  | 'SMOKING_ROOM'
  | 'PRAYER_ROOM'
  | 'AIR_CONDITIONING'
  | 'POS_PAYMENT'
  | 'RESTROOM'
  | 'BOARD_GAMES_AREA'
  | 'SNACK_BAR'
  | 'SPECTATOR_SEATING';
export type ResourceStatusEnum = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
export type DayOfWeekEnum =
  | 'SATURDAY'
  | 'SUNDAY'
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY';
export type OperatorRoleEnum = 'VENUE_OWNER' | 'VENUE_MANAGER' | 'VENUE_OPERATOR' | 'VENUE_REFEREE';
export type RegistrationTypeEnum = 'VENUE' | 'STORE';
export type RegistrationRequestStatusEnum = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ReviewStatusEnum = 'PUBLISHED' | 'PENDING' | 'REPORTED' | 'HIDDEN';
export type SocialPlatformEnum =
  | 'INSTAGRAM'
  | 'TELEGRAM'
  | 'WHATSAPP'
  | 'APARAT'
  | 'YOUTUBE'
  | 'TWITCH'
  | 'DISCORD'
  | 'X'
  | 'LINKEDIN'
  | 'TIKTOK'
  | 'WEBSITE'
  | 'OTHER';
export type VenueContractStatusEnum = 'DRAFT' | 'ACTIVE' | 'SUSPENDED' | 'TERMINATED';

// ================= PLAYER & TEAM =================
export type SkillLevelEnum = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'PRO';
export type GamingPlatformEnum =
  | 'STEAM'
  | 'PLAYSTATION'
  | 'XBOX'
  | 'RIOT'
  | 'EPIC_GAMES'
  | 'BATTLENET'
  | 'FACEIT'
  | 'DISCORD';
export type RankClaimStatusEnum = 'PENDING' | 'APPROVED' | 'REJECTED';
export type LeaderboardScopeEnum = 'GLOBAL' | 'PROVINCE' | 'CITY' | 'VENUE';
export type RankingTypeEnum = 'OFFICIAL_ELO' | 'CASUAL_SCORE' | 'XP_LEVEL';
export type TitleScopeTypeEnum = 'GLOBAL' | 'PROVINCE' | 'CITY' | 'VENUE';
export type TeamStatusEnum = 'ACTIVE' | 'DISBANDED' | 'SUSPENDED';
export type TeamRoleEnum = 'CAPTAIN' | 'VICE_CAPTAIN' | 'MEMBER' | 'SUBSTITUTE' | 'COACH';
export type TeamMemberStatusEnum = 'INVITED' | 'ACTIVE' | 'INACTIVE' | 'REMOVED' | 'DECLINED';

// ================= BOOKING & BILLING =================
export type BookingTypeEnum = 'FREE_PLAY' | 'MATCH_1V1' | 'WALK_IN';
export type BookingStatusEnum =
  | 'HELD'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED_BY_USER'
  | 'FORCE_MAJEURE_CANCELLED'
  | 'NO_SHOW'
  | 'EXPIRED';
export type PaymentMethodEnum = 'CASH' | 'POS' | 'WALLET' | 'ONLINE_GATEWAY';
export type CheckInVerificationMethodEnum = 'QR_SCAN' | 'BOOKING_NUMBER_MANUAL';
export type LobbyParticipantStatusEnum = 'ACTIVE' | 'LEFT_REFUNDED' | 'CANCELLED';
export type ResourceSessionStatusEnum = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'TERMINATED_EARLY';
export type WalletStatusEnum = 'ACTIVE' | 'FROZEN' | 'CLOSED';
export type WalletTransactionTypeEnum = 'DEPOSIT' | 'WITHDRAWAL' | 'PAYMENT' | 'REFUND' | 'REVERSAL';
export type PaymentTransactionTypeEnum = 'BOOKING_PAYMENT' | 'WALLET_TOPUP';
export type PaymentTransactionStatusEnum = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
export type PaymentGatewayProviderEnum = 'MOCK' | 'ZARINPAL' | 'SAMAN';
export type LedgerEntryTypeEnum =
  | 'HOLDING_CREDIT'
  | 'HOLDING_RELEASED'
  | 'WITHDRAWAL_LOCKED'
  | 'PAYOUT_SETTLED'
  | 'PENALTY_SPLIT'
  | 'REVERSAL'
  | 'REFUND';
export type SettlementStatusEnum = 'PENDING' | 'APPROVED' | 'SETTLED' | 'REJECTED';

// ================= MATCH & TOURNAMENT =================
export type MatchModeEnum = 'VENUE_OFFICIAL' | 'ONLINE_CASUAL';
export type MatchFormatEnum =
  | 'SOLO_1V1'
  | 'TEAM_VS_TEAM'
  | 'MULTI_PLAYER_FFA'
  | 'INDIVIDUAL_1V1'
  | 'INDIVIDUAL_FFA'
  | 'FREE_FOR_ALL'
  | 'TEAM_2V2'
  | 'TEAM_5V5'
  | 'CUSTOM';
export type MatchTypeEnum =
  | 'FRIENDLY_1V1'
  | 'COMPETITIVE_1V1'
  | 'KING_OF_HILL_CHALLENGE'
  | 'REVENGE_DUEL'
  | 'CASUAL_ONLINE_1V1';
export type MatchStatusEnum =
  | 'CHALLENGED'
  | 'ACCEPTED'
  | 'WAITING_FOR_PAYMENTS'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'CONFIRMATION_PENDING'
  | 'PENDING_VERIFICATION'
  | 'OFFICIALLY_COMPLETED'
  | 'CASUALLY_COMPLETED'
  | 'DISPUTED'
  | 'VOIDED'
  | 'EXPIRED_UNPAID'
  | 'CANCELLED'
  | 'FORFEITED';
export type MatchRoleEnum =
  | 'CHALLENGER'
  | 'DEFENDER'
  | 'TEAM_CAPTAIN'
  | 'TEAM_MEMBER'
  | 'SOLO_PLAYER';
export type ParticipantResultEnum =
  | 'WINNER'
  | 'LOSER'
  | 'DRAW'
  | 'FORFEIT'
  | 'NO_SHOW'
  | 'DISQUALIFIED';
export type DisputeStatusEnum = 'OPEN' | 'RESOLVED' | 'REJECTED';
export type MatchDisputeResolutionEnum = 'UPHELD_ORIGINAL_RESULT' | 'VOID_MATCH' | 'REPLAY_MATCH';
export type DisputeResolutionEnum = MatchDisputeResolutionEnum;
export type MemorialPhotoStatusEnum = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'HIDDEN';
export type TauntCategoryEnum = 'FRIENDLY' | 'COMPETITIVE' | 'REVENGE' | 'VICTORY' | 'DEFEAT';
export type TournamentFormatEnum = 'SINGLE_ELIMINATION' | 'DOUBLE_ELIMINATION' | 'ROUND_ROBIN';
export type TournamentParticipantTypeEnum = 'SOLO' | 'TEAM';
export type TournamentStatusEnum =
  | 'DRAFT'
  | 'REGISTRATION_OPEN'
  | 'REGISTRATION_CLOSED'
  | 'BRACKET_GENERATED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'CANCELLED';
export type TournamentParticipantStatusEnum =
  | 'REGISTERED'
  | 'CHECKED_IN'
  | 'ELIMINATED'
  | 'WINNER'
  | 'WITHDRAWN';
export type TournamentMatchStatusEnum = 'PENDING' | 'READY' | 'IN_PROGRESS' | 'COMPLETED' | 'BYE';

// ================= EVENTS & STORE =================
export type EventCategoryEnum =
  | 'ESPORTS_TOURNAMENT'
  | 'PHYSICAL_SPORTS_MATCH'
  | 'COMMUNITY_MEETUP'
  | 'WORKSHOP_EXHIBITION'
  | 'OTHER';
export type EventStatusEnum =
  | 'DRAFT'
  | 'PUBLISHED'
  | 'SALES_CLOSED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'CANCELLED';
export type EventTicketStatusEnum = 'ACTIVE' | 'USED' | 'REFUNDED' | 'EXPIRED';
export type StoreCategoryEnum = 'DIGITAL_GAMING' | 'SPORTS_GEAR' | 'HYBRID';
export type StoreStatusEnum = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED';
export type StoreContractStatusEnum = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'TERMINATED';
export type ProductTypeEnum = 'DIGITAL_IN_GAME' | 'PHYSICAL_GEAR';
export type DigitalProductCategoryEnum =
  | 'GAME_ACCOUNT'
  | 'SKIN'
  | 'BATTLE_PASS'
  | 'IN_GAME_CURRENCY'
  | 'DIGITAL_VOUCHER'
  | 'SUBSCRIPTION_CODE'
  | 'OTHER';
export type ProductStatusEnum = 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK' | 'ARCHIVED';
export type OrderDeliveryMethodEnum = 'DIGITAL_DELIVERY' | 'SHIPPING' | 'VENUE_PICKUP';
export type StoreOrderStatusEnum =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED'
  | 'REFUNDED';
export type StoreDisputeResolutionEnum = 'REFUND_BUYER' | 'RELEASE_TO_MERCHANT';
export type OrderDisputeResolutionEnum = StoreDisputeResolutionEnum;

// ================= SUBSCRIPTION & LOYALTY =================
export type SubscriptionTargetEnum = 'PLAYER' | 'VENUE';
export type SubscriptionTierEnum = 'FREE' | 'PRO' | 'ELITE';
export type SubscriptionStatusEnum = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type LoyaltyTierEnum = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
export type LoyaltyTransactionTypeEnum = 'EARN' | 'REDEEM' | 'EXPIRE' | 'ADJUSTMENT';
export type LoyaltySourceEnum =
  | 'MATCH_CASUAL'
  | 'MATCH_OFFICIAL'
  | 'BOOKING'
  | 'RAFFLE_PURCHASE'
  | 'REWARD_REDEMPTION'
  | 'ADMIN_ADJUSTMENT'
  | 'REFERRAL_BONUS'
  | 'SOCIAL_POST'
  | 'MATCH_PREDICTION'
  | 'QUEST_REWARD'
  | 'EVENT_ATTENDANCE'
  | 'STORE_PURCHASE';
export type RewardTypeEnum =
  | 'VENUE_DISCOUNT'
  | 'FREE_HOURS'
  | 'PHYSICAL_MERCHANDISE'
  | 'VIP_PASS'
  | 'DISCOUNT_VOUCHER';
export type VoucherStatusEnum = 'ACTIVE' | 'REDEEMED' | 'EXPIRED' | 'CANCELLED';
export type RaffleStatusEnum = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type DailyTicketStatusEnum = 'ACTIVE' | 'USED' | 'EXPIRED';
export type PredictionStakeTypeEnum = 'FREE_DAILY_TICKET' | 'LOYALTY_POINTS';
export type PredictionStatusEnum = 'PENDING' | 'WON' | 'LOST' | 'REFUNDED' | 'CANCELLED';
export type QuestTypeEnum = 'DAILY' | 'WEEKLY' | 'MILESTONE';
export type QuestTargetTypeEnum =
  | 'MATCH_WIN'
  | 'MATCH_PLAY'
  | 'VENUE_CHECKIN'
  | 'MATCH_PREDICTION'
  | 'SOCIAL_POST'
  | 'REFERRAL'
  | 'EVENT_ATTENDANCE';

// ================= SOCIAL, CHAT, NOTIFICATION, SUPPORT & CMS =================
export type AuthorTypeEnum = 'USER' | 'VENUE';
export type LinkedDomainTypeEnum = 'MATCH' | 'TOURNAMENT' | 'VENUE_EVENT' | 'NONE';
export type PostStatusEnum = 'PUBLISHED' | 'HIDDEN' | 'FLAGGED' | 'ARCHIVED';
export type ConversationTypeEnum = 'USER_VENUE' | 'MATCH_ROOM';
export type ChatParticipantTypeEnum = 'USER' | 'VENUE';
export type ChatContextTypeEnum =
  | 'BOOKING_INQUIRY'
  | 'ACTIVE_BOOKING'
  | 'MATCH_INQUIRY'
  | 'MATCH'
  | 'GENERAL';
export type ChatConversationStatusEnum =
  | 'ACTIVE'
  | 'READ_ONLY'
  | 'CLOSED'
  | 'BLOCKED'
  | 'BLOCKED_BY_VENUE'
  | 'BLOCKED_BY_ADMIN';
export type ChatMessageTypeEnum = 'TEXT' | 'IMAGE' | 'SYSTEM_NOTICE';
export type ChatSenderSideEnum = 'USER' | 'VENUE' | 'SYSTEM';
export type DevicePlatformEnum = 'ANDROID' | 'IOS' | 'WEB';
export type NotificationChannelEnum = 'IN_APP' | 'PUSH' | 'SMS';
export type NotificationCategoryEnum =
  | 'BOOKING'
  | 'MATCH'
  | 'LOYALTY'
  | 'SUBSCRIPTION'
  | 'SYSTEM'
  | 'SOCIAL'
  | 'SECURITY'
  | 'SUPPORT'
  | 'CHAT'
  | 'GUARDIAN'
  | 'EVENT'
  | 'TOURNAMENT'
  | 'QUEST';
export type NotificationReferenceTypeEnum =
  | 'BOOKING'
  | 'MATCH'
  | 'RAFFLE'
  | 'SUBSCRIPTION'
  | 'USER'
  | 'VENUE'
  | 'SOCIAL_POST'
  | 'SUPPORT_TICKET'
  | 'CHAT_CONVERSATION'
  | 'GUARDIAN_RELATIONSHIP'
  | 'SPECTATOR_EVENT'
  | 'SPECTATOR_TICKET'
  | 'TOURNAMENT'
  | 'MATCH_PREDICTION'
  | 'QUEST'
  | 'SYSTEM';
export type SmsTemplateEnum =
  | 'OTP_VERIFICATION'
  | 'BOOKING_CONFIRMED'
  | 'MATCH_CHALLENGE'
  | 'GUARDIAN_CONSENT_OTP'
  | 'SETTLEMENT_PAID'
  | 'TICKET_REPLIED';
export type TicketCategoryEnum =
  | 'BOOKING_ISSUE'
  | 'PAYMENT_BILLING'
  | 'MATCH_DISPUTE'
  | 'ACCOUNT_KYC'
  | 'TECHNICAL_BUG'
  | 'SUGGESTION'
  | 'STORE_DISPUTE';
export type TicketPriorityEnum = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketReferenceTypeEnum =
  | 'NONE'
  | 'BOOKING'
  | 'MATCH'
  | 'VENUE'
  | 'PAYMENT'
  | 'SUBSCRIPTION'
  | 'LOYALTY_VOUCHER'
  | 'STORE_ORDER';
export type TicketSenderTypeEnum = 'USER' | 'ADMIN' | 'SYSTEM';
export type SupportTicketStatusEnum =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_USER'
  | 'RESOLVED'
  | 'CLOSED';
export type TicketStatusEnum = SupportTicketStatusEnum;
export type AdCampaignStatusEnum = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'EXPIRED';
export type AdPlacementEnum =
  | 'LANDING_HERO_TOP'
  | 'LOGIN_SCREEN_SIDE'
  | 'VENUE_LIST_BANNER'
  | 'MATCH_FORM_SPONSOR'
  | 'BOOKING_CHECKOUT_BANNER'
  | 'PLAYER_DASHBOARD_BANNER';
export type LandingSectionTypeEnum =
  | 'HERO'
  | 'FEATURE_CARDS'
  | 'STATS_COUNTER'
  | 'FAQ'
  | 'TESTIMONIALS'
  | 'PRICING_PREVIEW'
  | 'CUSTOM_BLOCK';

// ================= WORKSPACE / CLIENT-SIDE SHELL TYPES =================
export type WorkspaceRole =
  | 'PLAYER'
  | 'GUARDIAN'
  | 'OPERATOR'
  | 'VENUE_OWNER'
  | 'SELLER'
  | 'ADMIN';

