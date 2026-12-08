import { apiGet, apiPut, safePublicGet } from './api-client';
import type {
  BusinessConfigResponse,
  ConfigCategoryEnum,
  UpdateBusinessConfigRequest,
} from '@/types';

export const configService = {
  getPublicConfigs: () =>
    safePublicGet<BusinessConfigResponse[]>('/configs/public', []),

  getAdminConfigs: (category?: ConfigCategoryEnum) =>
    apiGet<BusinessConfigResponse[]>('/admin/configs', {
      params: category ? { category } : undefined,
    }),

  getAdminConfigByKey: (key: string) =>
    apiGet<BusinessConfigResponse>(`/admin/configs/${encodeURIComponent(key)}`),

  updateAdminConfig: (key: string, payload: UpdateBusinessConfigRequest) =>
    apiPut<BusinessConfigResponse, UpdateBusinessConfigRequest>(
      `/admin/configs/${encodeURIComponent(key)}`,
      payload,
    ),
};

