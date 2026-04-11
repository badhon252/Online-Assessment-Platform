"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12];

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  label?: string;
}

export default function PaginationControls({
  page,
  totalPages,
  perPage,
  onPageChange,
  onPerPageChange,
  label = "Online Test Per Page",
}: PaginationControlsProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <div className="mt-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex h-8 w-8 items-center justify-center rounded border text-caption hover:bg-surface-hover disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="flex h-8 min-w-[2rem] items-center justify-center rounded border bg-white px-2 text-sm">
          {page}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="flex h-8 w-8 items-center justify-center rounded border text-caption hover:bg-surface-hover disabled:opacity-50"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="relative flex items-center gap-2 text-sm text-body">
        <span>{label}</span>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-1 rounded border bg-white px-2 py-1 text-sm"
        >
          {perPage} <ChevronUp className="h-3 w-3" />
        </button>
        {showDropdown && (
          <div className="absolute bottom-full right-0 mb-1 rounded border bg-white shadow-md">
            {ITEMS_PER_PAGE_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => {
                  onPerPageChange(n);
                  setShowDropdown(false);
                }}
                className="block w-full px-4 py-1.5 text-left text-sm hover:bg-surface-hover"
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
