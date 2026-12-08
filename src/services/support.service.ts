import { apiGet, apiGetPaged, apiPatch, apiPost } from './api-client';
import type {
  AdminReplyTicketRequest,
  AssignTicketRequest,
  CreateTicketRequest,
  PageableParams,
  PagedResponse,
  RateTicketRequest,
  ReplyTicketRequest,
  TicketFilter,
  TicketMessageResponse,
  TicketResponse,
  TicketSummaryResponse,
  UpdateTicketStatusRequest,
} from '@/types';

export const supportService = {
  createTicket: (payload: CreateTicketRequest) =>
    apiPost<TicketResponse, CreateTicketRequest>('/support/tickets', payload),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getMyTickets: (params?: PageableParams): Promise<PagedResponse<TicketSummaryResponse>> =>
    apiGetPaged<TicketSummaryResponse>('/support/tickets', { params }),

  getTicketById: (ticketId: string) =>
    apiGet<TicketResponse>(`/support/tickets/${ticketId}`),

  replyTicket: (ticketId: string, payload: ReplyTicketRequest) =>
    apiPost<TicketMessageResponse, ReplyTicketRequest>(
      `/support/tickets/${ticketId}/messages`,
      payload,
    ),

  rateTicket: (ticketId: string, payload: RateTicketRequest) =>
    apiPost<TicketResponse, RateTicketRequest>(`/support/tickets/${ticketId}/rate`, payload),

  closeTicket: (ticketId: string) =>
    apiPost<TicketResponse>(`/support/tickets/${ticketId}/close`),

  /**
   * **Spring Page<T>** normalized via `normalizePagedResponse`.
   */
  getAdminTickets: (
    params?: TicketFilter & PageableParams,
  ): Promise<PagedResponse<TicketSummaryResponse>> =>
    apiGetPaged<TicketSummaryResponse>('/admin/support/tickets', { params }),

  getAdminTicketById: (ticketId: string) =>
    apiGet<TicketResponse>(`/admin/support/tickets/${ticketId}`),

  assignAdminTicket: (ticketId: string, payload: AssignTicketRequest) =>
    apiPost<TicketResponse, AssignTicketRequest>(
      `/admin/support/tickets/${ticketId}/assign`,
      payload,
    ),

  replyAdminTicket: (ticketId: string, payload: AdminReplyTicketRequest) =>
    apiPost<TicketMessageResponse, AdminReplyTicketRequest>(
      `/admin/support/tickets/${ticketId}/messages`,
      payload,
    ),

  updateAdminTicketStatus: (ticketId: string, payload: UpdateTicketStatusRequest) =>
    apiPatch<TicketResponse, UpdateTicketStatusRequest>(
      `/admin/support/tickets/${ticketId}/status`,
      payload,
    ),
};

