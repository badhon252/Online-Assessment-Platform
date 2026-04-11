"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "employer") {
        router.replace("/employer/dashboard");
      } else {
        router.replace("/candidate/dashboard");
      }
    }
  }, [isAuthenticated, user, router]);

  if (isAuthenticated) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface">
      <div className="mb-10">
        <Image
          src="/images/logo.svg"
          alt="Logo"
          width={180}
          height={50}
          priority
        />
      </div>
      <h1 className="mb-2 text-2xl font-semibold text-heading">
        Online Assessment Platform
      </h1>
      <p className="mb-10 text-body">Choose your panel to sign in</p>

      <div className="flex gap-6">
        <Link
          href="/employer/login"
          className="flex h-40 w-56 flex-col items-center justify-center gap-3 rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-lighter">
            <svg
              className="h-6 w-6 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <span className="text-lg font-semibold text-heading">Employer</span>
          <span className="text-xs text-body">Manage tests & candidates</span>
        </Link>

        <Link
          href="/candidate/login"
          className="flex h-40 w-56 flex-col items-center justify-center gap-3 rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-lighter">
            <svg
              className="h-6 w-6 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <span className="text-lg font-semibold text-heading">Candidate</span>
          <span className="text-xs text-body">Take online assessments</span>
        </Link>
      </div>
    </div>
  );
}
