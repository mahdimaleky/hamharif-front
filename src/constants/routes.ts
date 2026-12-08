export const ROUTES = {
  // Public & SEO-First
  LANDING: '/',
  VENUES: '/venues',
  VENUE_DETAIL: (id: string) => `/venues/${id}`,
  SHOP: '/shop',
  PRODUCT_DETAIL: (slug: string) => `/shop/${slug}`,
  COMPETE: '/compete',
  TOURNAMENT_DETAIL: (id: string) => `/compete/tournaments/${id}`,
  EVENTS: '/events',
  EVENT_DETAIL: (id: string) => `/events/${id}`,
  SHOP_ORDERS: '/shop/orders',
  LEADERBOARD: '/leaderboard',
  TEAMS: '/teams',
  FEED: '/feed',
  SUPPORT: '/support',

  // Auth & Onboarding
  LOGIN: '/login',
  VERIFY: '/verify',
  ONBOARDING: '/onboarding',

  // Player Workspace
  PLAYER_HOME: '/home',
  VENUE_REGISTER: '/venues/register',
  VENUE_BOOK: (id: string) => `/venues/${id}/book`,
  CHECKOUT: '/checkout',
  CHECKOUT_DETAIL: (bookingId: string) => `/checkout/${bookingId}`,
  CHECKOUT_CALLBACK: '/checkout/callback',
  BOOKINGS: '/bookings',
  BOOKING_DETAIL: (bookingId: string) => `/bookings/${bookingId}`,
  LOBBY: '/lobby',
  WALLET: '/wallet',
  PROFILE: '/profile',
  CHAT: '/chat',
  MISSIONS: '/missions',
  NOTIFICATIONS: '/notifications',
  OFFLINE: '/offline',

  // Guardian Workspace
  GUARDIAN_HOME: '/guardian',

  // Operator Workspace
  OPERATOR_HOME: '/operator',

  // Venue Owner Workspace
  VENUE_OWNER_HOME: '/venue',

  // Seller Workspace
  SELLER_HOME: '/seller',

  // Admin Workspace
  ADMIN_HOME: '/admin',
} as const;

export const PRIVATE_ROUTE_PREFIXES = [
  '/login',
  '/verify',
  '/onboarding',
  '/home',
  '/checkout',
  '/bookings',
  '/lobby',
  '/wallet',
  '/profile',
  '/shop/orders',
  '/chat',
  '/missions',
  '/notifications',
  '/offline',
  '/guardian',
  '/operator',
  '/venue',
  '/seller',
  '/admin',
] as const;

