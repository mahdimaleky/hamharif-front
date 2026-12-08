'use client';

import { useMutation, type UseMutationOptions } from '@tanstack/react-query';

import { resolveErrorMessage } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';

export function useDomainMutation<TData, TError = unknown, TVariables = void, TContext = unknown>(
  options: UseMutationOptions<TData, TError, TVariables, TContext> & {
    successMessage?: string;
    silentError?: boolean;
  },
) {
  const { showToast } = useToast();
  const { successMessage, silentError, onSuccess, onError, ...rest } = options;

  return useMutation<TData, TError, TVariables, TContext>({
    ...rest,
    onSuccess: (data, variables, onMutateResult, context) => {
      if (successMessage) {
        showToast(successMessage, { variant: 'success' });
      }
      onSuccess?.(data, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutateResult, context) => {
      if (!silentError) {
        showToast(resolveErrorMessage(error), { variant: 'error' });
      }
      onError?.(error, variables, onMutateResult, context);
    },
  });
}

