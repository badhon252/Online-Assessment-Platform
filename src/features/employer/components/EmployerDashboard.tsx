"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useExamStore } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Users,
  FileText,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12];

export default function EmployerDashboard() {
  const { exams } = useExamStore();
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [showPerPageDropdown, setShowPerPageDropdown] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "employer") {
      router.replace("/employer/login");
    }
  }, [isAuthenticated, user, router]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredExams = useMemo(() => {
    if (!debouncedSearch.trim()) return exams;
    return exams.filter((e) =>
      e.title.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );
  }, [exams, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / perPage));
  const paginatedExams = filteredExams.slice(
    (page - 1) * perPage,
    page * perPage,
  );

  if (!isAuthenticated || user?.role !== "employer") return null;

  return (
    <AppShell headerTitle="Dashboard">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-800">Online Tests</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Input
                placeholder="Search by exam title"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-72 pr-10"
              />
              <button className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-r-md bg-[#6c3bfa] text-white">
                <Search className="h-4 w-4" />
              </button>
            </div>
            <Link href="/employer/test/create">
              <Button className="h-10 bg-[#6c3bfa] px-5 text-white hover:bg-[#5a2de0]">
                Create Online Test
              </Button>
            </Link>
          </div>
        </div>

        {/* Empty state */}
        {exams.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-20">
            <div className="mb-4 flex h-20 w-24 items-center justify-center">
              <svg
                viewBox="0 0 80 60"
                fill="none"
                className="h-16 w-20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="10"
                  y="8"
                  width="50"
                  height="38"
                  rx="4"
                  fill="#e5e7eb"
                />
                <rect
                  x="16"
                  y="14"
                  width="24"
                  height="3"
                  rx="1.5"
                  fill="#d1d5db"
                />
                <rect
                  x="16"
                  y="22"
                  width="30"
                  height="3"
                  rx="1.5"
                  fill="#d1d5db"
                />
                <rect
                  x="16"
                  y="30"
                  width="18"
                  height="3"
                  rx="1.5"
                  fill="#d1d5db"
                />
                <circle cx="52" cy="18" r="10" fill="#6c3bfa" opacity="0.2" />
                <path
                  d="M49 18L51 20L55 16"
                  stroke="#6c3bfa"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="58" cy="38" r="8" fill="#ef4444" opacity="0.3" />
                <path
                  d="M55.5 35.5L60.5 40.5M60.5 35.5L55.5 40.5"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-800">
              No Online Test Available
            </h3>
            <p className="text-sm text-gray-500">
              Currently, there are no online tests available. Please check back
              later for updates.
            </p>
          </div>
        )}

        {/* Exam cards grid */}
        {filteredExams.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {paginatedExams.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <h3 className="mb-4 text-base font-semibold text-gray-800">
                    {exam.title}
                  </h3>
                  <div className="mb-4 flex items-center gap-6 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      Candidates:{" "}
                      <strong className="text-gray-700">
                        {exam.totalCandidates.toLocaleString() || "Not Set"}
                      </strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-4 w-4" />
                      Question Set:{" "}
                      <strong className="text-gray-700">
                        {exam.totalQuestionSets || "Not Set"}
                      </strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      Exam Slots:{" "}
                      <strong className="text-gray-700">
                        {exam.totalSlots || "Not Set"}
                      </strong>
                    </span>
                  </div>
                  <Link href={`/employer/test/${exam.id}`}>
                    <Button
                      variant="outline"
                      className="border-[#6c3bfa] text-[#6c3bfa] hover:bg-[#f5f3ff]"
                    >
                      View Candidates
                    </Button>
                  </Link>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex h-8 w-8 items-center justify-center rounded border text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="flex h-8 min-w-[2rem] items-center justify-center rounded border bg-white px-2 text-sm">
                  {page}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded border text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex items-center gap-2 text-sm text-gray-500">
                <span>Online Test Per Page</span>
                <button
                  onClick={() => setShowPerPageDropdown(!showPerPageDropdown)}
                  className="flex items-center gap-1 rounded border bg-white px-2 py-1 text-sm"
                >
                  {perPage} <ChevronUp className="h-3 w-3" />
                </button>
                {showPerPageDropdown && (
                  <div className="absolute bottom-full right-0 mb-1 rounded border bg-white shadow-md">
                    {ITEMS_PER_PAGE_OPTIONS.map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          setPerPage(n);
                          setPage(1);
                          setShowPerPageDropdown(false);
                        }}
                        className="block w-full px-4 py-1.5 text-left text-sm hover:bg-gray-50"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
