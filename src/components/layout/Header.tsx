"use client";

import { useAuthStore } from "@/features/auth/store";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";

interface HeaderProps {
  title?: string;
  centerText?: string;
}

export default function Header({ title, centerText }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(e.target as Node)
    ) {
      setDropdownOpen(false);
    }
  }, []);

  // Only attach the listener when the dropdown is actually open
  useEffect(() => {
    if (!dropdownOpen) return;
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen, handleClickOutside]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white"
      style={{
        boxShadow:
          "0px 2.71px 4.4px 0px #C0C0C007, 0px 6.86px 11.12px 0px #C0C0C00A, 0px 14px 22.68px 0px #C0C0C00C, 0px 28.84px 46.72px 0px #C0C0C00F, 0px 79px 128px 0px #C0C0C017",
      }}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6">
        {/* Left: Logo */}
        <div className="flex items-center gap-4">
          <Image
            src="/logo.svg"
            alt="Logo"
            width={116}
            height={32}
            className="h-8 w-auto"
            priority
          />
          {title && (
            <span className="text-sm font-medium text-muted-foreground">
              {title}
            </span>
          )}
        </div>

        {/* Center: Title */}
        {(centerText || user?.role === "candidate") && (
          <h1 className="text-lg font-semibold text-header-brand">
            {centerText || "Online Assessment"}
          </h1>
        )}

        {/* Right: User menu or spacer */}
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-divider">
                <span className="text-sm font-medium text-body">
                  {user.name.charAt(0)}
                </span>
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium leading-tight max-w-[140px] truncate">
                  {user.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Ref.ID: {user.refId}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-md border bg-white py-1 shadow-lg">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-surface-hover cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          centerText && <div className="w-[116px]" />
        )}
      </div>
    </header>
  );
}
