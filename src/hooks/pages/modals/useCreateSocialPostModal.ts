'use client';

import { useCallback, useState } from 'react';

import { useCreatePostMutation } from '@/hooks/queries/useGuardianSocialQueries';
import type { LinkedDomainTypeEnum } from '@/types';

/**
 * X15 — مودال انتشار پست در فید جامعه
 */
export function useCreateSocialPostModal(isOpen: boolean, onClose: () => void) {
  const [content, setContent] = useState('');
  const [linkedDomainType, setLinkedDomainType] = useState<LinkedDomainTypeEnum>('NONE');
  const [linkedDomainId, setLinkedDomainId] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createPostMutation = useCreatePostMutation();

  const handleSubmit = useCallback(async () => {
    setErrorMessage(null);
    if (content.trim().length < 3) {
      setErrorMessage('متن پست باید حداقل ۳ کاراکتر باشد.');
      return;
    }

    await createPostMutation.mutateAsync({
      authorType: 'USER',
      content: content.trim(),
      linkedDomainType,
      linkedDomainId:
        linkedDomainType !== 'NONE' && linkedDomainId.trim() ? linkedDomainId.trim() : undefined,
    });

    setContent('');
    setLinkedDomainType('NONE');
    setLinkedDomainId('');
    onClose();
  }, [content, createPostMutation, linkedDomainId, linkedDomainType, onClose]);

  return {
    isOpen,
    content,
    setContent,
    linkedDomainType,
    setLinkedDomainType,
    linkedDomainId,
    setLinkedDomainId,
    errorMessage,
    isPending: createPostMutation.isPending,
    handleSubmit,
    closeModal: onClose,
  };
}

