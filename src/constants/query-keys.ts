export const QUERY_KEYS = {
  // Auth & Referrals
  AUTH_ME: ['auth', 'me'] as const,
  REFERRALS_ME: (params?: Record<string, unknown>) => ['referrals', 'me', params ?? {}] as const,

  // Geo, Config, CMS, Attachments & SEO
  PROVINCES: ['geo', 'provinces'] as const,
  CITIES: (provinceId: string) => ['geo', 'cities', provinceId] as const,
  DISTRICTS: (cityId: string) => ['geo', 'districts', cityId] as const,
  METRO_STATIONS: (cityId: string) => ['geo', 'metro-stations', cityId] as const,
  ATTACHMENT_URL: (id: string) => ['attachments', id, 'url'] as const,
  ENTITY_ATTACHMENTS: (entityType: string, entityId: string) =>
    ['attachments', 'entity', entityType, entityId] as const,
  PUBLIC_CONFIGS: ['configs', 'public'] as const,
  ADMIN_CONFIGS: (category?: string) => ['admin', 'configs', category ?? 'ALL'] as const,
  CMS_LANDING: ['cms', 'landing'] as const,
  CMS_ADS: (placement: string, cityId?: string) => ['cms', 'ads', placement, cityId] as const,
  ADMIN_CAMPAIGNS: (params?: Record<string, unknown>) => ['admin', 'campaigns', params ?? {}] as const,
  ADMIN_LANDING_SECTIONS: ['admin', 'landing-sections'] as const,

  // Venues & Games
  GAMES: ['games'] as const,
  AMENITIES: ['amenities'] as const,
  VENUE_CATEGORIES: ['venues', 'categories'] as const,
  VENUES: (params?: Record<string, unknown>) => ['venues', params ?? {}] as const,
  VENUE_BY_ID: (id: string) => ['venues', 'id', id] as const,
  VENUE_RESOURCES: (venueId: string) => ['venues', venueId, 'resources'] as const,
  VENUE_GAMES: (venueId: string) => ['venues', venueId, 'games'] as const,
  VENUE_HAPPY_HOUR: (venueId: string) => ['venues', venueId, 'happy-hour'] as const,
  VENUE_SLOTS: (venueId: string, date?: string) => ['venues', venueId, 'slots', date] as const,
  VENUE_REVIEWS: (venueId: string, page = 0) => ['venues', venueId, 'reviews', page] as const,
  MY_VENUES: (params?: Record<string, unknown>) => ['venue-management', 'my', params ?? {}] as const,
  OPERATOR_FLOOR_GRID: (venueId: string) => ['operator', 'floor-grid', venueId] as const,
  VENUE_CONTRACT: (venueId: string) => ['venues', venueId, 'contract'] as const,
  ADMIN_VENUES: (params?: Record<string, unknown>) => ['admin', 'venues', params ?? {}] as const,
  ADMIN_PARTNER_REGISTRATIONS: (params?: Record<string, unknown>) =>
    ['admin', 'partner-registrations', params ?? {}] as const,
  ADMIN_PARTNER_REGISTRATION_DETAIL: (id: string) =>
    ['admin', 'partner-registrations', 'detail', id] as const,

  // Bookings & Lobbies
  BOOKING_DETAIL: (id: string) => ['bookings', id] as const,
  MY_BOOKINGS: (params?: Record<string, unknown>) => ['bookings', 'my', params ?? {}] as const,
  BOOKING_AVAILABLE_SLOTS: (venueId: string, resourceId: string, date: string) =>
    ['bookings', 'available-slots', venueId, resourceId, date] as const,
  RECOMMENDED_SLOTS: (params?: Record<string, unknown>) =>
    ['bookings', 'recommended-slots', params ?? {}] as const,
  OPEN_LOBBIES: (params?: Record<string, unknown>) => ['bookings', 'open-lobbies', params ?? {}] as const,
  LOBBY_DETAIL: (bookingId: string) => ['bookings', bookingId, 'lobby'] as const,
  OPERATOR_SCHEDULE_GRID: (venueId: string, date: string) =>
    ['operator', 'schedule-grid', venueId, date] as const,

  // Players & Teams
  MY_PASSPORT: ['players', 'me', 'passport'] as const,
  PLAYER_PASSPORT: (userId: string) => ['players', userId, 'passport'] as const,
  PLAYER_CARD: (userId: string) => ['players', userId, 'card'] as const,
  MY_GAME_PROFILES: ['players', 'me', 'game-profiles'] as const,
  MY_GAME_PANEL: (gameId: string) => ['players', 'me', 'game-panel', gameId] as const,
  MY_COLLECTION: (params?: Record<string, unknown>) => ['players', 'me', 'collection', params ?? {}] as const,
  LEADERBOARD: (params?: Record<string, unknown>) => ['players', 'leaderboard', params ?? {}] as const,
  MY_RANK_CLAIMS: ['players', 'me', 'rank-claims'] as const,
  PENDING_RANK_CLAIMS: (params?: Record<string, unknown>) => ['players', 'rank-claims', 'pending', params ?? {}] as const,
  TEAMS: (params?: Record<string, unknown>) => ['teams', params ?? {}] as const,
  MY_TEAMS: ['teams', 'me'] as const,
  TEAM_DETAIL: (id: string) => ['teams', id] as const,

  // Matches & Tournaments
  MATCHMAKING_OPPONENTS: (params?: Record<string, unknown>) => ['matchmaking', 'opponents', params ?? {}] as const,
  MY_MATCHES: (params?: Record<string, unknown>) => ['matches', 'my', params ?? {}] as const,
  MATCH_DETAIL: (id: string) => ['matches', id] as const,
  MATCH_TAUNTS: (category?: string) => ['matches', 'taunts', category ?? 'ALL'] as const,
  OPERATOR_REFEREE_QUEUE: (venueId: string, params?: Record<string, unknown>) =>
    ['operator', 'matches', venueId, params ?? {}] as const,
  ADMIN_MATCH_DISPUTES: (params?: Record<string, unknown>) => ['admin', 'matches', 'disputes', params ?? {}] as const,
  TOURNAMENTS: (params?: Record<string, unknown>) => ['tournaments', params ?? {}] as const,
  TOURNAMENT_DETAIL: (id: string) => ['tournaments', id] as const,
  TOURNAMENT_BRACKET: (id: string) => ['tournaments', id, 'bracket'] as const,

  // Events & Store
  EVENTS: (params?: Record<string, unknown>) => ['events', params ?? {}] as const,
  EVENT_DETAIL: (id: string) => ['events', id] as const,
  EVENT_PEERS: (eventId: string, params?: Record<string, unknown>) =>
    ['events', eventId, 'peers', params ?? {}] as const,
  EVENT_TICKET_PASS: (ticketId: string) => ['events', 'tickets', ticketId, 'pass'] as const,
  MY_EVENT_TICKETS: (params?: Record<string, unknown>) => ['events', 'tickets', 'my', params ?? {}] as const,
  STORES: (params?: Record<string, unknown>) => ['stores', params ?? {}] as const,
  STORE_BY_SLUG: (slug: string) => ['stores', 'slug', slug] as const,
  PRODUCTS: (params?: Record<string, unknown>) => ['products', params ?? {}] as const,
  PRODUCT_BY_SLUG: (slug: string) => ['products', 'slug', slug] as const,
  MY_STORE_ORDERS: (params?: Record<string, unknown>) => ['store', 'orders', 'my', params ?? {}] as const,
  STORE_ORDER_DETAIL: (orderId: string) => ['store', 'orders', orderId] as const,
  MY_STORE: ['stores', 'me'] as const,
  MERCHANT_ORDERS: (params?: Record<string, unknown>) => ['stores', 'me', 'orders', params ?? {}] as const,
  MERCHANT_LEDGER: ['stores', 'me', 'ledger'] as const,

  // Billing, Subscriptions & Loyalty
  WALLET: ['wallet'] as const,
  WALLET_TRANSACTIONS: (params?: Record<string, unknown>) => ['wallet', 'transactions', params ?? {}] as const,
  VENUE_LEDGER: (venueId: string) => ['operator', 'billing', 'ledger', venueId] as const,
  VENUE_SETTLEMENTS: (venueId: string, params?: Record<string, unknown>) =>
    ['operator', 'billing', 'settlements', venueId, params ?? {}] as const,
  ADMIN_SETTLEMENTS: (params?: Record<string, unknown>) => ['admin', 'billing', 'settlements', params ?? {}] as const,
  SUBSCRIPTION_PLANS: (targetType?: string) => ['subscriptions', 'plans', targetType ?? 'ALL'] as const,
  ACTIVE_SUBSCRIPTION: (targetType: string, targetId: string) =>
    ['subscriptions', 'active', targetType, targetId] as const,
  LOYALTY_ME: ['loyalty', 'me'] as const,
  LOYALTY_TRANSACTIONS: (params?: Record<string, unknown>) =>
    ['loyalty', 'transactions', params ?? {}] as const,
  LOYALTY_VOUCHERS_ME: (params?: Record<string, unknown>) =>
    ['loyalty', 'vouchers', 'me', params ?? {}] as const,
  LOYALTY_REWARDS: (venueId?: string) => ['loyalty', 'rewards', venueId ?? 'ALL'] as const,
  LOYALTY_QUESTS: ['loyalty', 'quests'] as const,
  LOYALTY_RAFFLES: ['loyalty', 'raffles'] as const,
  DAILY_TICKET_SUMMARY: ['loyalty', 'daily-tickets', 'summary'] as const,
  MY_PREDICTIONS: (params?: Record<string, unknown>) =>
    ['loyalty', 'predictions', 'my', params ?? {}] as const,
  MATCH_PREDICTION_POOL: (matchId: string) => ['loyalty', 'predictions', 'pool', matchId] as const,

  // Guardian, Social, Chat, Notifications & Support
  GUARDIAN_DASHBOARD: ['guardian', 'dashboard'] as const,
  GUARDIAN_DIGEST: ['guardian', 'digest'] as const,
  GUARDIAN_APPROVALS: (params?: Record<string, unknown>) => ['guardian', 'approvals', params ?? {}] as const,
  ADMIN_GUARDIAN_KYC: (params?: Record<string, unknown>) => ['admin', 'guardians', 'kyc', params ?? {}] as const,
  SOCIAL_POSTS: (params?: Record<string, unknown>) => ['social', 'posts', params ?? {}] as const,
  SOCIAL_POST_COMMENTS: (postId: string, params?: Record<string, unknown>) =>
    ['social', 'posts', postId, 'comments', params ?? {}] as const,
  CHAT_CONVERSATIONS: (page = 0) => ['chat', 'conversations', page] as const,
  CHAT_CONVERSATION_DETAIL: (id: string) => ['chat', 'conversations', 'detail', id] as const,
  CHAT_MESSAGES_CURSOR: (conversationId: string) => ['chat', 'messages', 'cursor', conversationId] as const,
  NOTIFICATIONS: (page = 0) => ['notifications', page] as const,
  NOTIFICATIONS_UNREAD_COUNT: ['notifications', 'unread-count'] as const,
  MY_TICKETS: (params?: Record<string, unknown>) => ['support', 'tickets', params ?? {}] as const,
  TICKET_DETAIL: (ticketId: string) => ['support', 'tickets', 'detail', ticketId] as const,
  ADMIN_TICKETS: (params?: Record<string, unknown>) => ['admin', 'support', 'tickets', params ?? {}] as const,
} as const;
