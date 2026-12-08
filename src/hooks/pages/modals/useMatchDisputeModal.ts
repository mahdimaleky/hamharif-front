'use client';

import { useCallback, useState } from 'react';

import { useFileDisputeMutation } from '@/hooks/queries/usePlayerMatchQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { useToast } from '@/providers/ToastProvider';

/**
 * X13 — اعتراض به نتیجه مسابقه (تا ۲۴ ساعت پس از پایان)
 */
export function useMatchDisputeModal(matchId: string) {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [proofAttachmentId, setProofAttachmentId] = useState<string | undefined>();
  const [lastFile, setLastFile] = useState<File | null>(null);

  const disputeMutation = useFileDisputeMutation();
  const attachmentUpload = useAttachmentUpload();

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const uploadProof = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setLastFile(file);
      const uploaded = await attachmentUpload.uploadFile({
        file,
        type: 'MATCH_DISPUTE_PROOF',
      });
      if (uploaded?.id) {
        setProofAttachmentId(uploaded.id);
      }
    },
    [attachmentUpload],
  );

  const retryUpload = useCallback(async () => {
    if (!lastFile) return;
    await uploadProof(lastFile);
  }, [lastFile, uploadProof]);

  const submitDispute = useCallback(async () => {
    if (!reason.trim()) {
      showToast('شرح اختلاف را بنویسید.', { variant: 'warning' });
      return;
    }
    await disputeMutation.mutateAsync({
      id: matchId,
      payload: {
        reason: reason.trim(),
        proofAttachmentId,
      },
    });
    setReason('');
    setProofAttachmentId(undefined);
    setLastFile(null);
    attachmentUpload.clearUploaded();
    setIsOpen(false);
  }, [attachmentUpload, disputeMutation, matchId, proofAttachmentId, reason, showToast]);

  return {
    isOpen,
    openModal,
    closeModal,
    reason,
    setReason,
    proofAttachmentId,
    isUploading: attachmentUpload.isUploading,
    uploadError: attachmentUpload.error,
    uploadProof,
    retryUpload,
    isSubmitting: disputeMutation.isPending,
    submitDispute,
  };
}

