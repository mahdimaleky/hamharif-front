'use client';

import { useCallback, useState } from 'react';

import {
  useAttachGuardianKycMutation,
  useVerifyMinorConsentMutation,
} from '@/hooks/queries/useGuardianSocialQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { toEnglishDigits } from '@/lib/utils';
import type { GuardianRelationshipResponse } from '@/types';

/**
 * X11 — مودال تایید پیامکی اتصال والد و آپلود مدرک سرپرستی با تضمین امحای فیزیکی KYC
 */
export function useGuardianConsentModal(
  relationship: GuardianRelationshipResponse | null,
  onClose: () => void,
) {
  const [otpCode, setOtpCode] = useState('');
  const [uploadedAttachmentId, setUploadedAttachmentId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifyConsentMutation = useVerifyMinorConsentMutation();
  const attachKycMutation = useAttachGuardianKycMutation();
  const attachmentUpload = useAttachmentUpload();

  const handleVerifyOtp = useCallback(async () => {
    if (!relationship) return;
    setErrorMessage(null);
    const normalized = toEnglishDigits(otpCode).trim();
    if (!/^\d{5}$/.test(normalized)) {
      setErrorMessage('کد تایید ارسال‌شده به موبایل فرزند باید دقیقاً ۵ رقم باشد.');
      return;
    }

    await verifyConsentMutation.mutateAsync({
      relationshipId: relationship.id,
      otpCode: normalized,
    });
  }, [otpCode, relationship, verifyConsentMutation]);

  const handleUploadKycFile = useCallback(
    async (file: File) => {
      if (!relationship) return;
      setErrorMessage(null);
      const uploaded = await attachmentUpload.uploadFile({
        file,
        type: 'GUARDIAN_KYC_DOCUMENT',
        entityType: 'GUARDIAN_RELATIONSHIP',
        entityId: relationship.id,
      });
      if (uploaded?.id) {
        setUploadedAttachmentId(uploaded.id);
        await attachKycMutation.mutateAsync({
          relationshipId: relationship.id,
          attachmentId: uploaded.id,
        });
      }
    },
    [attachKycMutation, attachmentUpload, relationship],
  );

  return {
    isOpen: Boolean(relationship),
    relationship,
    otpCode,
    setOtpCode,
    uploadedAttachmentId,
    errorMessage,
    isUploading: attachmentUpload.isUploading || attachKycMutation.isPending,
    isVerifying: verifyConsentMutation.isPending,
    handleVerifyOtp,
    handleUploadKycFile,
    closeModal: onClose,
  };
}

