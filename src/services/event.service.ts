import {
  apiDelete,
  apiGet,
  apiGetPaged,
  apiPost,
  apiPut,
  safePublicPagedGet,
} from './api-client';
import type {
  CancelEventRequest,
  CreateSpectatorEventRequest,
  CreateTicketTierRequest,
  EventPeerFilter,
  EventPeerResponse,
  EventTicketTierResponse,
  GateScanResponse,
  PageableParams,
  PurchaseTicketsRequest,
  SendPeerMeetupInviteRequest,
  SpectatorEventFilter,
  SpectatorEventResponse,
  SpectatorEventSummaryResponse,
  SpectatorTicketResponse,
  TicketPassResponse,
  UpdateSpectatorEventRequest,
  UpdateTicketTierRequest,
  ValidateGateQrRequest,
} from '@/types';

export const eventService = {
  // Public Spectator Events
  listEvents: (params?: SpectatorEventFilter & PageableParams) =>
    safePublicPagedGet<SpectatorEventSummaryResponse>('/events', { params }),

  getEventById: (eventId: string) =>
    apiGet<SpectatorEventResponse>(`/events/${eventId}`, { allowAnonymousFallback: true }),

  getEventBySlug: (slug: string) =>
    apiGet<SpectatorEventResponse>(`/events/slug/${encodeURIComponent(slug)}`, {
      allowAnonymousFallback: true,
    }),

  purchaseTickets: (eventId: string, payload: PurchaseTicketsRequest) =>
    apiPost<SpectatorTicketResponse[], PurchaseTicketsRequest>(
      `/events/${eventId}/tickets/purchase`,
      payload,
    ),

  getMyTickets: (params?: PageableParams) =>
    apiGetPaged<SpectatorTicketResponse>('/events/tickets/my', { params }),

  getTicketPass: (ticketId: string) =>
    apiGet<TicketPassResponse>(`/events/tickets/${ticketId}/pass`),

  getEventPeers: (eventId: string, params?: EventPeerFilter) =>
    apiGet<EventPeerResponse[]>(`/events/${eventId}/peers`, { params }),

  sendPeerMeetupInvite: (eventId: string, payload: SendPeerMeetupInviteRequest) =>
    apiPost<void, SendPeerMeetupInviteRequest>(`/events/${eventId}/peers/meetup-invite`, payload),

  // Venue Organizer Events
  getVenueEvents: (venueId: string, params?: PageableParams) =>
    apiGetPaged<SpectatorEventResponse>(`/venues/${venueId}/events`, { params }),

  getVenueEventById: (venueId: string, eventId: string) =>
    apiGet<SpectatorEventResponse>(`/venues/${venueId}/events/${eventId}`),

  createVenueEvent: (venueId: string, payload: CreateSpectatorEventRequest) =>
    apiPost<SpectatorEventResponse, CreateSpectatorEventRequest>(
      `/venues/${venueId}/events`,
      payload,
    ),

  updateVenueEvent: (venueId: string, eventId: string, payload: UpdateSpectatorEventRequest) =>
    apiPut<SpectatorEventResponse, UpdateSpectatorEventRequest>(
      `/venues/${venueId}/events/${eventId}`,
      payload,
    ),

  publishVenueEvent: (venueId: string, eventId: string) =>
    apiPost<SpectatorEventResponse>(`/venues/${venueId}/events/${eventId}/publish`),

  cancelVenueEvent: (venueId: string, eventId: string, payload: CancelEventRequest) =>
    apiPost<SpectatorEventResponse, CancelEventRequest>(
      `/venues/${venueId}/events/${eventId}/cancel`,
      payload,
    ),

  createTicketTier: (venueId: string, eventId: string, payload: CreateTicketTierRequest) =>
    apiPost<EventTicketTierResponse, CreateTicketTierRequest>(
      `/venues/${venueId}/events/${eventId}/tiers`,
      payload,
    ),

  updateTicketTier: (
    venueId: string,
    eventId: string,
    tierId: string,
    payload: UpdateTicketTierRequest,
  ) =>
    apiPut<EventTicketTierResponse, UpdateTicketTierRequest>(
      `/venues/${venueId}/events/${eventId}/tiers/${tierId}`,
      payload,
    ),

  deleteTicketTier: (venueId: string, eventId: string, tierId: string) =>
    apiDelete<void>(`/venues/${venueId}/events/${eventId}/tiers/${tierId}`),

  // Operator Gate Scanner
  validateGateQr: (payload: ValidateGateQrRequest) =>
    apiPost<GateScanResponse, ValidateGateQrRequest>('/operator/events/gate/validate-qr', payload),

  // Admin Events
  getAdminEvents: (params?: SpectatorEventFilter & PageableParams) =>
    apiGetPaged<SpectatorEventResponse>('/admin/events', { params }),

  cancelAdminEvent: (eventId: string, payload: CancelEventRequest) =>
    apiPost<SpectatorEventResponse, CancelEventRequest>(
      `/admin/events/${eventId}/cancel`,
      payload,
    ),
};

