'use client';

import { useCallback, useState } from 'react';

import { resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { attachmentService, type UploadAttachmentParams } from '@/services/attachment.service';
import type { AttachmentResponse, EntityTypeEnum } from '@/types';

const PRIVATE_URL_TTL_MS = 55 * 60 * 1000; // Refresh before 60-minute MinIO presigned expiry

export interface UploadedAttachmentItem {
  attachment: AttachmentResponse;
  fetchedAt: number;
}

export function useAttachmentUpload() {
  const { showToast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [isAttaching, setIsAttaching] = useState(false);
  const [uploadedItems, setUploadedItems] = useState<UploadedAttachmentItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (params: UploadAttachmentParams): Promise<AttachmentResponse | null> => {
      setIsUploading(true);
      setError(null);
      try {
        const uploaded = await attachmentService.upload(params);
        setUploadedItems((prev) => [...prev, { attachment: uploaded, fetchedAt: Date.now() }]);
        return uploaded;
      } catch (err) {
        const message = resolveErrorMessage(err);
        setError(message);
        showToast(message, { variant: 'error' });
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [showToast],
  );

  const attachPending = useCallback(
    async (
      attachmentIds: string[],
      entityType: EntityTypeEnum,
      entityId: string,
    ): Promise<boolean> => {
      if (attachmentIds.length === 0) return true;
      setIsAttaching(true);
      try {
        if (attachmentIds.length === 1 && attachmentIds[0]) {
          await attachmentService.attach(attachmentIds[0], entityType, entityId);
        } else {
          await attachmentService.attachBatch(entityType, entityId, attachmentIds);
        }
        return true;
      } catch (err) {
        const message = resolveErrorMessage(err);
        showToast(message, { variant: 'error' });
        return false;
      } finally {
        setIsAttaching(false);
      }
    },
    [showToast],
  );

  const refreshPrivateUrl = useCallback(
    async (attachmentId: string): Promise<string | null> => {
      try {
        const existing = uploadedItems.find((i) => i.attachment.id === attachmentId);
        if (
          existing &&
          existing.attachment.accessLevel === 'PUBLIC'
        ) {
          return existing.attachment.url;
        }
        if (
          existing &&
          Date.now() - existing.fetchedAt < PRIVATE_URL_TTL_MS
        ) {
          return existing.attachment.url;
        }
        const { url } = await attachmentService.getFreshUrl(attachmentId);
        setUploadedItems((prev) =>
          prev.map((item) =>
            item.attachment.id === attachmentId
              ? { attachment: { ...item.attachment, url }, fetchedAt: Date.now() }
              : item,
          ),
        );
        return url;
      } catch (err) {
        showToast(resolveErrorMessage(err), { variant: 'error' });
        return null;
      }
    },
    [uploadedItems, showToast],
  );

  const removeUploaded = useCallback(
    async (attachmentId: string) => {
      try {
        await attachmentService.remove(attachmentId);
        setUploadedItems((prev) => prev.filter((item) => item.attachment.id !== attachmentId));
      } catch (err) {
        showToast(resolveErrorMessage(err), { variant: 'error' });
      }
    },
    [showToast],
  );

  const clearUploaded = useCallback(() => {
    setUploadedItems([]);
    setError(null);
  }, []);

  return {
    isUploading,
    isAttaching,
    uploadedItems,
    uploadedIds: uploadedItems.map((i) => i.attachment.id),
    error,
    uploadFile,
    attachPending,
    refreshPrivateUrl,
    removeUploaded,
    clearUploaded,
  };
}

