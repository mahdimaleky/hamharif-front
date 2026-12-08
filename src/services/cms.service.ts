import {
  apiDelete,
  apiGet,
  apiGetPaged,
  apiPost,
  apiPut,
  safePublicGet,
} from './api-client';
import type {
  AdBannerResponse,
  AdCampaignResponse,
  AdPlacementEnum,
  CreateAdBannerRequest,
  CreateAdCampaignRequest,
  CreateLandingSectionRequest,
  LandingPageResponse,
  LandingSectionResponse,
  PageableParams,
  PagedResponse,
  ReorderLandingSectionsRequest,
  UpdateAdBannerRequest,
  UpdateAdCampaignRequest,
  UpdateLandingSectionRequest,
} from '@/types';

export const cmsService = {
  getLandingPage: () =>
    safePublicGet<LandingPageResponse | null>('/cms/landing', null),

  getAds: (params: {
    placement: AdPlacementEnum;
    cityId?: string;
    gameId?: string;
    userRole?: string;
  }) => safePublicGet<AdBannerResponse[]>('/cms/ads', [], { params }),

  trackAdImpression: (bannerId: string) =>
    apiPost<void>(`/cms/ads/${bannerId}/impression`, undefined, {
      allowAnonymousFallback: true,
    }).catch(() => undefined),

  trackAdClick: (bannerId: string) =>
    apiPost<void>(`/cms/ads/${bannerId}/click`, undefined, {
      allowAnonymousFallback: true,
    }).catch(() => undefined),

  // Admin CMS Campaigns (**Spring Page<T>** normalized via apiGetPaged)
  getAdminCampaigns: (params?: PageableParams): Promise<PagedResponse<AdCampaignResponse>> =>
    apiGetPaged<AdCampaignResponse>('/admin/cms/campaigns', { params }),

  getAdminCampaignById: (id: string) =>
    apiGet<AdCampaignResponse>(`/admin/cms/campaigns/${id}`),

  createAdminCampaign: (payload: CreateAdCampaignRequest) =>
    apiPost<AdCampaignResponse, CreateAdCampaignRequest>('/admin/cms/campaigns', payload),

  updateAdminCampaign: (id: string, payload: UpdateAdCampaignRequest) =>
    apiPut<AdCampaignResponse, UpdateAdCampaignRequest>(
      `/admin/cms/campaigns/${id}`,
      payload,
    ),

  // Admin Banners
  getCampaignBanners: (campaignId: string) =>
    apiGet<AdBannerResponse[]>(`/admin/cms/banners/campaign/${campaignId}`),

  createAdminBanner: (payload: CreateAdBannerRequest) =>
    apiPost<AdBannerResponse, CreateAdBannerRequest>('/admin/cms/banners', payload),

  updateAdminBanner: (id: string, payload: UpdateAdBannerRequest) =>
    apiPut<AdBannerResponse, UpdateAdBannerRequest>(`/admin/cms/banners/${id}`, payload),

  deleteAdminBanner: (id: string) => apiDelete<void>(`/admin/cms/banners/${id}`),

  // Admin Landing Sections
  getAdminLandingSections: () =>
    apiGet<LandingSectionResponse[]>('/admin/cms/landing/sections'),

  getAdminLandingSectionById: (id: string) =>
    apiGet<LandingSectionResponse>(`/admin/cms/landing/sections/${id}`),

  createAdminLandingSection: (payload: CreateLandingSectionRequest) =>
    apiPost<LandingSectionResponse, CreateLandingSectionRequest>(
      '/admin/cms/landing/sections',
      payload,
    ),

  updateAdminLandingSection: (id: string, payload: UpdateLandingSectionRequest) =>
    apiPut<LandingSectionResponse, UpdateLandingSectionRequest>(
      `/admin/cms/landing/sections/${id}`,
      payload,
    ),

  deleteAdminLandingSection: (id: string) =>
    apiDelete<void>(`/admin/cms/landing/sections/${id}`),

  reorderAdminLandingSections: (payload: ReorderLandingSectionsRequest) =>
    apiPost<void, ReorderLandingSectionsRequest>(
      '/admin/cms/landing/sections/reorder',
      payload,
    ),
};

