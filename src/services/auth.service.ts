import {
  apiGet,
  apiPost,
} from './api-client';
import type {
  AuthTokenResponse,
  GoogleAuthRequest,
  PageableParams,
  PasswordLoginRequest,
  ReferralStatsResponse,
  RefreshTokenRequest,
  RegisterPasswordRequest,
  SendOtpRequest,
  UserSummaryResponse,
  VerifyOtpRequest,
} from '@/types';

export const authService = {
  sendOtp: (payload: SendOtpRequest) =>
    apiPost<void, SendOtpRequest>('/auth/otp/send', payload, { skipAuthHeader: true }),

  verifyOtp: (payload: VerifyOtpRequest) =>
    apiPost<AuthTokenResponse, VerifyOtpRequest>('/auth/otp/verify', payload, {
      skipAuthHeader: true,
    }),

  registerPassword: (payload: RegisterPasswordRequest) =>
    apiPost<AuthTokenResponse, RegisterPasswordRequest>('/auth/password/register', payload, {
      skipAuthHeader: true,
    }),

  loginPassword: (payload: PasswordLoginRequest) =>
    apiPost<AuthTokenResponse, PasswordLoginRequest>('/auth/password/login', payload, {
      skipAuthHeader: true,
    }),

  loginGoogle: (payload: GoogleAuthRequest) =>
    apiPost<AuthTokenResponse, GoogleAuthRequest>('/auth/google', payload, {
      skipAuthHeader: true,
    }),

  refreshToken: (payload: RefreshTokenRequest) =>
    apiPost<AuthTokenResponse, RefreshTokenRequest>('/auth/refresh-token', payload, {
      skipAuthHeader: true,
    }),

  logout: () => apiPost<void>('/auth/logout'),

  getMe: () => apiGet<UserSummaryResponse>('/auth/me'),

  getMyReferrals: (params?: PageableParams) =>
    apiGet<ReferralStatsResponse>('/referrals/me', { params }),
};
