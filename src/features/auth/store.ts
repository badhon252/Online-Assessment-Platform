"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "employer" | "candidate";

/** Sync a lightweight cookie so Next.js middleware can read auth state. */
function setAuthCookie(role: UserRole | null, expiresAt: number | null) {
  if (typeof document === "undefined") return;
  if (role && expiresAt) {
    const expires = new Date(expiresAt).toUTCString();
    document.cookie = `auth-role=${role}; path=/; expires=${expires}; SameSite=Lax`;
  } else {
    document.cookie =
      "auth-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  }
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  refId: string;
  image?: string;
}

// Mock users for demo — in production, replace with real backend auth
const MOCK_USERS: { user: MockUser; password: string }[] = [
  {
    user: {
      id: "emp-1",
      name: "Arif Hossain",
      email: "employer@test.com",
      role: "employer",
      refId: "16101121",
    },
    password: "employer123",
  },
  {
    user: {
      id: "cand-1",
      name: "Jhon Smith Doe",
      email: "candidate@test.com",
      role: "candidate",
      refId: "12341341",
    },
    password: "candidate123",
  },
];

// Session expires after 8 hours
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

interface AuthState {
  user: MockUser | null;
  isAuthenticated: boolean;
  sessionExpiresAt: number | null;
}

interface AuthStore extends AuthState {
  _hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;
  login: (
    email: string,
    password: string,
  ) => { success: boolean; error?: string };
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      sessionExpiresAt: null,
      _hasHydrated: false,

      setHasHydrated: (v: boolean) => set({ _hasHydrated: v }),

      login: (email: string, password: string) => {
        const match = MOCK_USERS.find(
          (u) => u.user.email.toLowerCase() === email.toLowerCase(),
        );

        if (!match || match.password !== password) {
          return { success: false, error: "Invalid email or password" };
        }

        const expiresAt = Date.now() + SESSION_DURATION_MS;
        set({
          user: match.user,
          isAuthenticated: true,
          sessionExpiresAt: expiresAt,
        });
        setAuthCookie(match.user.role, expiresAt);
        return { success: true };
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          sessionExpiresAt: null,
        });
        setAuthCookie(null, null);
      },
    }),
    {
      name: "auth-store",
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Check session expiry on rehydration
        if (state.sessionExpiresAt && Date.now() > state.sessionExpiresAt) {
          state.logout(); // also clears the cookie
        }
        // Sync cookie with store — if store says logged out, clear any stale cookie
        if (!state.isAuthenticated) {
          setAuthCookie(null, null);
        }
        state.setHasHydrated(true);
      },
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        sessionExpiresAt: state.sessionExpiresAt,
      }),
    },
  ),
);
