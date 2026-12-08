import {
  apiClient,
  apiDelete,
  apiGet,
  apiGetList,
  apiGetPaged,
  apiPatch,
  apiPost,
  apiPut,
  safePublicPagedGet,
} from './api-client';
import type {
  AddVenueGameRequest,
  ApiResponse,
  AssignOperatorRequest,
  AttachmentResponse,
  AttachmentTypeEnum,
  AvailableSlotResponse,
  CreateGameRequest,
  CreatePartnerRegistrationRequest,
  CreateVenueContractRequest,
  CreateVenueContractVersionRequest,
  CreateVenueRequest,
  CreateVenueResourceRequest,
  CreateVenueReviewRequest,
  EquipmentTypeEnum,
  FamilyCertificationRequest,
  GameResponse,
  HappyHourConfigRequest,
  HappyHourConfigResponse,
  PageableParams,
  PartnerRegistrationFilter,
  PartnerRegistrationResponse,
  RejectPartnerRegistrationRequest,
  ReplyVenueReviewRequest,
  ResourceStatusEnum,
  UpdateBankDetailsRequest,
  UpdateVenueRequest,
  UpdateVenueResourceRequest,
  VenueAmenityResponse,
  VenueCategoryResponse,
  VenueContractResponse,
  VenueContractVersionResponse,
  VenueFilter,
  VenueFloorGridResponse,
  VenueGameResponse,
  VenueOperatorResponse,
  VenueResourceResponse,
  VenueResponse,
  VenueReviewResponse,
  VenueSummaryResponse,
} from '@/types';

export const venueService = {
  // Public Discovery (permitAll — resilient array/page unwrapping with anonymous fallback)
  getAmenities: () =>
    apiGetList<VenueAmenityResponse>('/amenities', { allowAnonymousFallback: true }),

  getGames: () =>
    apiGetList<GameResponse>('/games', { allowAnonymousFallback: true }),

  getCategories: () =>
    apiGetList<VenueCategoryResponse>('/venues/categories', { allowAnonymousFallback: true }),

  listVenues: (params?: VenueFilter & PageableParams) =>
    safePublicPagedGet<VenueSummaryResponse>('/venues', { params, skipAuthHeader: true }),

  getVenueById: (id: string) =>
    apiGet<VenueResponse>(`/venues/${id}`, { skipAuthHeader: true, allowAnonymousFallback: true }),

  getAvailableSlots: (id: string, params?: { date?: string; equipmentType?: EquipmentTypeEnum }) =>
    apiGet<AvailableSlotResponse[]>(`/venues/${id}/available-slots`, {
      params,
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getHappyHour: (id: string) =>
    apiGet<HappyHourConfigResponse>(`/venues/${id}/happy-hour`, {
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getResources: (id: string) =>
    apiGet<VenueResourceResponse[]>(`/venues/${id}/resources`, {
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getVenueGames: (id: string) =>
    apiGet<VenueGameResponse[]>(`/venues/${id}/games`, {
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getResourceGames: (id: string, resourceId: string) =>
    apiGet<VenueGameResponse[]>(`/venues/${id}/resources/${resourceId}/games`, {
      skipAuthHeader: true,
      allowAnonymousFallback: true,
    }),

  getReviews: (
    id: string,
    params?: { page?: number; size?: number; sortBy?: string; sortDirection?: 'asc' | 'desc' },
  ) =>
    safePublicPagedGet<VenueReviewResponse>(`/venues/${id}/reviews`, {
      params,
      skipAuthHeader: true,
    }),

  createReview: (id: string, payload: CreateVenueReviewRequest) =>
    apiPost<VenueReviewResponse, CreateVenueReviewRequest>(`/venues/${id}/reviews`, payload),

  submitPartnerRegistration: (payload: CreatePartnerRegistrationRequest) =>
    apiPost<PartnerRegistrationResponse, CreatePartnerRegistrationRequest>(
      '/partner-registrations',
      payload,
      { skipAuthHeader: true },
    ),

  // Venue Owner & Manager Management
  getMyVenues: (params?: PageableParams) =>
    apiGetPaged<VenueSummaryResponse>('/venue-management/venues/my', { params }),

  createVenue: (payload: CreateVenueRequest) =>
    apiPost<VenueResponse, CreateVenueRequest>('/venue-management/venues', payload),

  updateVenue: (id: string, payload: UpdateVenueRequest) =>
    apiPut<VenueResponse, UpdateVenueRequest>(`/venue-management/venues/${id}`, payload),

  getManagementResources: (id: string) =>
    apiGet<VenueResourceResponse[]>(`/venue-management/venues/${id}/resources`),

  createResource: (id: string, payload: CreateVenueResourceRequest) =>
    apiPost<VenueResourceResponse, CreateVenueResourceRequest>(
      `/venue-management/venues/${id}/resources`,
      payload,
    ),

  updateResource: (id: string, resourceId: string, payload: UpdateVenueResourceRequest) =>
    apiPut<VenueResourceResponse, UpdateVenueResourceRequest>(
      `/venue-management/venues/${id}/resources/${resourceId}`,
      payload,
    ),

  deleteResource: (id: string, resourceId: string) =>
    apiDelete<void>(`/venue-management/venues/${id}/resources/${resourceId}`),

  uploadVenueAttachment: async (
    id: string,
    params: {
      file: File;
      attachmentType?: AttachmentTypeEnum;
      isPrimary?: boolean;
      displayOrder?: number;
      caption?: string;
    },
  ): Promise<AttachmentResponse> => {
    const formData = new FormData();
    formData.append('file', params.file);
    if (params.attachmentType) formData.append('attachmentType', params.attachmentType);
    if (params.isPrimary !== undefined) formData.append('isPrimary', String(params.isPrimary));
    if (params.displayOrder !== undefined) formData.append('displayOrder', String(params.displayOrder));
    if (params.caption) formData.append('caption', params.caption);

    const res = await apiClient.post<ApiResponse<AttachmentResponse>>(
      `/venue-management/venues/${id}/attachments/upload`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data.data as AttachmentResponse;
  },

  getManagementAttachments: (id: string) =>
    apiGet<AttachmentResponse[]>(`/venue-management/venues/${id}/attachments`),

  deleteVenueAttachment: (id: string, attachmentId: string) =>
    apiDelete<void>(`/venue-management/venues/${id}/attachments/${attachmentId}`),

  setPrimaryVenueAttachment: (id: string, attachmentId: string) =>
    apiPatch<void>(`/venue-management/venues/${id}/attachments/${attachmentId}/primary`),

  addVenueGame: (id: string, payload: AddVenueGameRequest) =>
    apiPost<VenueGameResponse, AddVenueGameRequest>(`/venue-management/venues/${id}/games`, payload),

  addResourceGame: (id: string, resourceId: string, payload: AddVenueGameRequest) =>
    apiPost<VenueGameResponse, AddVenueGameRequest>(
      `/venue-management/venues/${id}/resources/${resourceId}/games`,
      payload,
    ),

  removeResourceGame: (id: string, resourceId: string, gameId: string) =>
    apiDelete<void>(`/venue-management/venues/${id}/resources/${resourceId}/games/${gameId}`),

  removeVenueGame: (id: string, gameId: string) =>
    apiDelete<void>(`/venue-management/venues/${id}/games/${gameId}`),

  updateHappyHour: (id: string, payload: HappyHourConfigRequest) =>
    apiPatch<HappyHourConfigResponse, HappyHourConfigRequest>(
      `/venue-management/venues/${id}/happy-hour`,
      payload,
    ),

  getManagementHappyHour: (id: string) =>
    apiGet<HappyHourConfigResponse>(`/venue-management/venues/${id}/happy-hour`),

  assignOperator: (id: string, payload: AssignOperatorRequest) =>
    apiPost<VenueOperatorResponse, AssignOperatorRequest>(
      `/venue-management/venues/${id}/operators`,
      payload,
    ),

  removeOperator: (id: string, operatorId: string) =>
    apiDelete<void>(`/venue-management/venues/${id}/operators/${operatorId}`),

  getOperators: (id: string) =>
    apiGet<VenueOperatorResponse[]>(`/venue-management/venues/${id}/operators`),

  replyReview: (id: string, reviewId: string, payload: ReplyVenueReviewRequest) =>
    apiPost<VenueReviewResponse, ReplyVenueReviewRequest>(
      `/venue-management/venues/${id}/reviews/${reviewId}/reply`,
      payload,
    ),

  // Operator Live Floor
  getOperatorFloorGrid: (venueId: string) =>
    apiGet<VenueFloorGridResponse>('/operator/floor-grid', { params: { venueId } }),

  updateOperatorResourceStatus: (venueId: string, resourceId: string, status: ResourceStatusEnum) =>
    apiPatch<VenueResourceResponse>(
      `/operator/venues/${venueId}/resources/${resourceId}/status`,
      undefined,
      { params: { status } },
    ),

  // Commercial Contracts
  getVenueContract: (venueId: string) =>
    apiGet<VenueContractResponse>(`/venues/${venueId}/contract`),

  createVenueContract: (payload: CreateVenueContractRequest) =>
    apiPost<VenueContractResponse, CreateVenueContractRequest>('/venues/contracts', payload),

  createContractVersion: (contractId: string, payload: CreateVenueContractVersionRequest) =>
    apiPost<VenueContractVersionResponse, CreateVenueContractVersionRequest>(
      `/venues/contracts/${contractId}/versions`,
      payload,
    ),

  getContractVersions: (contractId: string) =>
    apiGet<VenueContractVersionResponse[]>(`/venues/contracts/${contractId}/versions`),

  updateContractBankDetails: (venueId: string, payload: UpdateBankDetailsRequest) =>
    apiPut<VenueContractResponse, UpdateBankDetailsRequest>(
      `/venues/${venueId}/contract/bank-details`,
      payload,
    ),

  // Admin Venue Governance
  getAdminVenues: (params?: VenueFilter & PageableParams) =>
    apiGetPaged<VenueSummaryResponse>('/admin/venues', { params }),

  approveAdminVenue: (id: string) => apiPost<VenueResponse>(`/admin/venues/${id}/approve`),

  suspendAdminVenue: (id: string, reason?: string) =>
    apiPost<VenueResponse>(`/admin/venues/${id}/suspend`, undefined, {
      params: reason ? { reason } : undefined,
    }),

  setFamilyCertification: (id: string, payload: FamilyCertificationRequest) =>
    apiPatch<VenueResponse, FamilyCertificationRequest>(
      `/admin/venues/${id}/family-certification`,
      payload,
    ),

  createAdminGame: (payload: CreateGameRequest) =>
    apiPost<GameResponse, CreateGameRequest>('/admin/games', payload),

  getAdminPartnerRegistrations: (params?: PartnerRegistrationFilter & PageableParams) =>
    apiGetPaged<PartnerRegistrationResponse>('/admin/partner-registrations', { params }),

  getAdminPartnerRegistrationById: (id: string) =>
    apiGet<PartnerRegistrationResponse>(`/admin/partner-registrations/${id}`),

  approveAdminPartnerRegistration: (id: string) =>
    apiPost<PartnerRegistrationResponse>(`/admin/partner-registrations/${id}/approve`),

  rejectAdminPartnerRegistration: (id: string, payload: RejectPartnerRegistrationRequest) =>
    apiPost<PartnerRegistrationResponse, RejectPartnerRegistrationRequest>(
      `/admin/partner-registrations/${id}/reject`,
      payload,
    ),
};
