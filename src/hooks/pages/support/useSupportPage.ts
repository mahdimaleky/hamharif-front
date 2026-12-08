'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useCloseTicketMutation,
  useCreateTicketMutation,
  useMyTicketsQuery,
  useRateTicketMutation,
  useReplyTicketMutation,
  useTicketDetailQuery,
} from '@/hooks/queries/useNotificationSupportQueries';
import { useAttachmentUpload } from '@/hooks/shared/useAttachmentUpload';
import { resolveErrorMessage } from '@/lib/utils';
import { useAuthSessionStore } from '@/stores/auth-session';
import type { TicketCategoryEnum, TicketPriorityEnum } from '@/types';

export const TICKET_CATEGORY_LABELS: Record<TicketCategoryEnum, string> = {
  BOOKING_ISSUE: 'مشکل رزرو و سانس',
  PAYMENT_BILLING: 'پرداخت، کیف پول و بازپرداخت',
  MATCH_DISPUTE: 'اعتراض و داوری مسابقه',
  STORE_DISPUTE: 'اختلاف سفارش فروشگاه امانی',
  ACCOUNT_KYC: 'هویت، امنیت و مدارک والدین',
  TECHNICAL_BUG: 'گزارش خطای فنی',
  SUGGESTION: 'پیشنهاد و همکاری',
};

export function useSupportPage() {
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));
  const [page, setPage] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);

  // Create Ticket Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketCategoryEnum>('BOOKING_ISSUE');
  const [priority, setPriority] = useState<TicketPriorityEnum>('MEDIUM');
  const [body, setBody] = useState('');
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  // Reply & Rating State
  const [replyBody, setReplyBody] = useState('');
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState('');

  const ticketsQuery = useMyTicketsQuery({ page, size: 15 }, isAuthenticated);
  const tickets = useMemo(() => ticketsQuery.data?.content ?? [], [ticketsQuery.data]);
  const totalPages = ticketsQuery.data?.totalPages ?? 1;

  const activeTicketId = useMemo(() => {
    if (selectedTicketId) return selectedTicketId;
    return tickets[0]?.id ?? '';
  }, [selectedTicketId, tickets]);

  const detailQuery = useTicketDetailQuery(activeTicketId || undefined);
  const createMutation = useCreateTicketMutation();
  const replyMutation = useReplyTicketMutation(activeTicketId);
  const closeMutation = useCloseTicketMutation(activeTicketId);
  const rateMutation = useRateTicketMutation(activeTicketId);
  const attachmentUpload = useAttachmentUpload();

  const publicMessages = useMemo(
    () => (detailQuery.data?.messages ?? []).filter((m) => !m.internalNote),
    [detailQuery.data],
  );

  const handleUploadAttachment = useCallback(
    async (file: File) => {
      const uploaded = await attachmentUpload.uploadFile({
        file,
        type: 'TICKET_ATTACHMENT',
        entityType: 'TICKET',
      });
      if (uploaded?.id) {
        setAttachmentIds((prev) => [...prev, uploaded.id]);
      }
    },
    [attachmentUpload],
  );

  const handleCreateTicket = useCallback(async () => {
    setFormError(null);
    if (subject.trim().length < 4 || body.trim().length < 10) {
      setFormError('لطفاً موضوع (حداقل ۴ کاراکتر) و شرح کامل مشکل (حداقل ۱۰ کاراکتر) را وارد کنید.');
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        subject: subject.trim(),
        category,
        priority,
        body: body.trim(),
        attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined,
      });

      setSelectedTicketId(created.id);
      setSubject('');
      setBody('');
      setAttachmentIds([]);
      setIsNewTicketOpen(false);
    } catch (err) {
      setFormError(resolveErrorMessage(err));
    }
  }, [attachmentIds, body, category, createMutation, priority, subject]);

  const handleReplyTicket = useCallback(async () => {
    if (!activeTicketId || !replyBody.trim()) return;
    try {
      await replyMutation.mutateAsync({ body: replyBody.trim() });
      setReplyBody('');
    } catch {
      // Toast handled by useDomainMutation
    }
  }, [activeTicketId, replyBody, replyMutation]);

  const handleCloseTicket = useCallback(async () => {
    if (!activeTicketId) return;
    try {
      await closeMutation.mutateAsync();
    } catch {
      // Toast handled by useDomainMutation
    }
  }, [activeTicketId, closeMutation]);

  const handleRateTicket = useCallback(async () => {
    if (!activeTicketId) return;
    try {
      await rateMutation.mutateAsync({
        rating: ratingValue,
        feedback: ratingFeedback.trim() || undefined,
      });
      setRatingFeedback('');
    } catch {
      // Toast handled by useDomainMutation
    }
  }, [activeTicketId, rateMutation, ratingFeedback, ratingValue]);

  return {
    isAuthenticated,
    page,
    setPage,
    totalPages,
    tickets,
    ticketsLoading: ticketsQuery.isLoading,
    activeTicketId,
    setSelectedTicketId,
    ticketDetail: detailQuery.data ?? null,
    detailLoading: detailQuery.isLoading,
    publicMessages,
    isNewTicketOpen,
    setIsNewTicketOpen,
    subject,
    setSubject,
    category,
    setCategory,
    priority,
    setPriority,
    body,
    setBody,
    attachmentIds,
    isUploading: attachmentUpload.isUploading,
    formError,
    createPending: createMutation.isPending,
    replyBody,
    setReplyBody,
    replyPending: replyMutation.isPending,
    closePending: closeMutation.isPending,
    ratingValue,
    setRatingValue,
    ratingFeedback,
    setRatingFeedback,
    ratePending: rateMutation.isPending,
    handleUploadAttachment,
    handleCreateTicket,
    handleReplyTicket,
    handleCloseTicket,
    handleRateTicket,
  };
}
