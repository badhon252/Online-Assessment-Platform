"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "employer" | "candidate";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  refId: string;
  image?: string;
}

// Mock users for demo
const MOCK_USERS: MockUser[] = [
  {
    id: "emp-1",
    name: "Arif Hossain",
    email: "employer@test.com",
    role: "employer",
    refId: "16101121",
  },
  {
    id: "cand-1",
    name: "Jhon Smith Doe",
    email: "candidate@test.com",
    role: "candidate",
    refId: "12341341",
  },
];

interface AuthStore {
  user: MockUser | null;
  isAuthenticated: boolean;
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

      login: (email: string, _password: string) => {
        const user = MOCK_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase(),
        );

        if (!user) {
          return { success: false, error: "Invalid email or password" };
        }

        // Accept any non-empty password for mock auth
        set({ user, isAuthenticated: true });
        return { success: true };
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: "auth-store",
    },
  ),
);
