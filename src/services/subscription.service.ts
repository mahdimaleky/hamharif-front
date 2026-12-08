import { apiGet, apiPost, safePublicGet } from './api-client';
import type {
  CreateSubscriptionPlanRequest,
  SubscribeRequest,
  SubscriptionPlanResponse,
  SubscriptionResponse,
  SubscriptionTargetEnum,
} from '@/types';

export const subscriptionService = {
  listPlans: (targetType?: SubscriptionTargetEnum) =>
    safePublicGet<SubscriptionPlanResponse[]>('/subscriptions/plans', [], {
      params: targetType ? { targetType } : undefined,
    }),

  getPlanById: (id: string) =>
    apiGet<SubscriptionPlanResponse>(`/subscriptions/plans/${id}`, {
      allowAnonymousFallback: true,
    }),

  createAdminPlan: (payload: CreateSubscriptionPlanRequest) =>
    apiPost<SubscriptionPlanResponse, CreateSubscriptionPlanRequest>(
      '/subscriptions/plans',
      payload,
    ),

  getActiveSubscription: (targetType: SubscriptionTargetEnum, targetId: string) =>
    safePublicGet<SubscriptionResponse | null>('/subscriptions/active', null, {
      params: { targetType, targetId },
    }),

  subscribe: (payload: SubscribeRequest) =>
    apiPost<SubscriptionResponse, SubscribeRequest>('/subscriptions/subscribe', payload),

  cancelSubscription: (id: string) =>
    apiPost<SubscriptionResponse>(`/subscriptions/${id}/cancel`),
};

