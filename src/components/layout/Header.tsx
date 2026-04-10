"use client";

import { useAuthStore } from "@/features/auth/store";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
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
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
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

        {/* Center: Title (for candidate panel) */}
        {user?.role === "candidate" && (
          <h1 className="text-lg font-semibold text-[#2f308c]">
            Online Assessment
          </h1>
        )}

        {/* Right: User menu */}
        {user && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200">
                <span className="text-sm font-medium text-gray-600">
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
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
