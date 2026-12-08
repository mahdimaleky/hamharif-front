import { apiClient, apiDelete, apiGet, apiPatch, apiPost } from './api-client';
import type {
  ApiResponse,
  AttachmentResponse,
  AttachmentTypeEnum,
  EntityTypeEnum,
} from '@/types';

export interface UploadAttachmentParams {
  file: File;
  type: AttachmentTypeEnum;
  entityType?: EntityTypeEnum;
  entityId?: string;
  caption?: string;
  isPrimary?: boolean;
  displayOrder?: number;
}

export const attachmentService = {
  upload: async (params: UploadAttachmentParams): Promise<AttachmentResponse> => {
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('type', params.type);
    if (params.entityType) formData.append('entityType', params.entityType);
    if (params.entityId) formData.append('entityId', params.entityId);
    if (params.caption) formData.append('caption', params.caption);
    if (params.isPrimary !== undefined) formData.append('isPrimary', String(params.isPrimary));
    if (params.displayOrder !== undefined) {
      formData.append('displayOrder', String(params.displayOrder));
    }

    const res = await apiClient.post<ApiResponse<AttachmentResponse>>(
      '/attachments/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return res.data.data as AttachmentResponse;
  },

  attach: (attachmentId: string, entityType: EntityTypeEnum, entityId: string) =>
    apiPost<{ url: string }>(`/attachments/${attachmentId}/attach`, undefined, {
      params: { entityType, entityId },
    }),

  attachBatch: (entityType: EntityTypeEnum, entityId: string, attachmentIds: string[]) =>
    apiPost<void, string[]>('/attachments/attach-batch', attachmentIds, {
      params: { entityType, entityId },
    }),

  getByEntity: (entityType: EntityTypeEnum, entityId: string, type?: AttachmentTypeEnum) =>
    apiGet<AttachmentResponse[]>(`/attachments/entity/${entityType}/${entityId}`, {
      params: type ? { type } : undefined,
      allowAnonymousFallback: true,
    }),

  getPrimaryByEntity: (entityType: EntityTypeEnum, entityId: string, type?: AttachmentTypeEnum) =>
    apiGet<AttachmentResponse>(`/attachments/entity/${entityType}/${entityId}/primary`, {
      params: type ? { type } : undefined,
      allowAnonymousFallback: true,
    }),

  updateMetadata: (
    attachmentId: string,
    params: { caption?: string; displayOrder?: number; isPrimary?: boolean },
  ) => apiPatch<AttachmentResponse>(`/attachments/${attachmentId}`, undefined, { params }),

  setPrimary: (attachmentId: string) =>
    apiPatch<AttachmentResponse>(`/attachments/${attachmentId}/primary`),

  reorder: (entityType: EntityTypeEnum, entityId: string, attachmentIds: string[]) =>
    apiPatch<AttachmentResponse[], string[]>(
      `/attachments/entity/${entityType}/${entityId}/reorder`,
      attachmentIds,
    ),

  remove: (attachmentId: string) => apiDelete<void>(`/attachments/${attachmentId}`),

  /** Refreshes a 60-minute presigned URL for PRIVATE/PROTECTED attachments */
  getFreshUrl: (attachmentId: string) =>
    apiGet<{ url: string }>(`/attachments/${attachmentId}/url`),
};

