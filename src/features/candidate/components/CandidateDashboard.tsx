"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useExamStore } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Clock,
  FileText,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12];

export default function CandidateDashboard() {
  const { exams, hasSubmitted } = useExamStore();
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [showPerPageDropdown, setShowPerPageDropdown] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "candidate") {
      router.replace("/candidate/login");
    }
  }, [isAuthenticated, user, router]);

  // Only show exams that have questions
  const availableExams = useMemo(() => {
    return exams.filter((e) => e.questions.length > 0);
  }, [exams]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredExams = useMemo(() => {
    if (!debouncedSearch.trim()) return availableExams;
    return availableExams.filter((e) =>
      e.title.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );
  }, [availableExams, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / perPage));
  const paginatedExams = filteredExams.slice(
    (page - 1) * perPage,
    page * perPage,
  );

  if (!isAuthenticated || user?.role !== "candidate") return null;

  return (
    <AppShell headerTitle="Dashboard">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-800">Online Tests</h2>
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
        </div>

        {/* Exam cards grid */}
        {filteredExams.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {paginatedExams.map((exam) => {
                const submitted = hasSubmitted(exam.id, user!.id);
                return (
                  <div
                    key={exam.id}
                    className="rounded-xl border bg-white p-5 shadow-sm"
                  >
                    <h3 className="mb-4 text-base font-semibold text-gray-800">
                      {exam.title}
                    </h3>
                    <div className="mb-4 flex items-center gap-6 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        Duration:{" "}
                        <strong className="text-gray-700">
                          {exam.duration} min
                        </strong>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-4 w-4" />
                        Question:{" "}
                        <strong className="text-gray-700">
                          {exam.questions.length}
                        </strong>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <XCircle className="h-4 w-4" />
                        Negative Marking:{" "}
                        <strong className="text-gray-700">
                          {exam.negativeMarking}/wrong
                        </strong>
                      </span>
                    </div>
                    {submitted ? (
                      <Button
                        variant="outline"
                        disabled
                        className="border-green-500 text-green-600"
                      >
                        Completed
                      </Button>
                    ) : (
                      <Link href={`/candidate/exam/${exam.id}`}>
                        <Button
                          variant="outline"
                          className="border-[#6c3bfa] text-[#6c3bfa] hover:bg-[#f5f3ff]"
                        >
                          Start
                        </Button>
                      </Link>
                    )}
                  </div>
                );
              })}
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
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-20">
            <p className="text-gray-500">No exams available at the moment.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
