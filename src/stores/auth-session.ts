import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AuthTokenResponse, UserProfileExtras, UserSummaryResponse } from '@/types';

export interface AuthSessionState {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
  user: UserSummaryResponse | null;
  profileExtras: UserProfileExtras;
  isHydrated: boolean;

  setSession: (auth: AuthTokenResponse) => void;
  updateTokens: (accessToken: string, refreshToken: string, expiresIn?: number) => void;
  setUser: (user: UserSummaryResponse | null) => void;
  updateProfileExtras: (patch: Partial<UserProfileExtras>) => void;
  clearSession: () => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useAuthSessionStore = create<AuthSessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      user: null,
      profileExtras: {},
      isHydrated: false,

      setSession: (auth) =>
        set(() => ({
          accessToken: auth.accessToken,
          refreshToken: auth.refreshToken,
          expiresAt: auth.expiresIn ? Date.now() + auth.expiresIn * 1000 : null,
          user: auth.user,
        })),

      updateTokens: (accessToken, refreshToken, expiresIn) =>
        set((state) => ({
          accessToken,
          refreshToken,
          expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : state.expiresAt,
        })),

      setUser: (user) => set({ user }),

      updateProfileExtras: (patch) =>
        set((state) => ({
          profileExtras: {
            ...state.profileExtras,
            ...patch,
          },
        })),

      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          user: null,
          profileExtras: {},
        }),

      setHydrated: (isHydrated) => set({ isHydrated }),
    }),
    {
      name: 'hh-auth-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
        user: state.user,
        profileExtras: state.profileExtras,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

