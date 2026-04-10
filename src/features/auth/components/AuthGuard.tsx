"use client";

import { useAuthStore, type UserRole } from "@/features/auth/store";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

interface AuthGuardProps {
  role: UserRole;
  children: ReactNode;
}

/**
 * Waits for Zustand hydration before rendering children.
 * If the session is missing or the role doesn't match, redirects to login.
 * The middleware already handles the server-side redirect on hard navigations,
 * but this guard covers client-side transitions and the hydration gap.
 */
export default function AuthGuard({ role, children }: AuthGuardProps) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated || user?.role !== role) {
      router.replace("/");
    }
  }, [_hasHydrated, isAuthenticated, user, role, router]);

  // Wait for hydration — prevents the flash-redirect on reload
  if (!_hasHydrated) {
    return null;
  }

  if (!isAuthenticated || user?.role !== role) {
    return null;
  }

  return <>{children}</>;
}
