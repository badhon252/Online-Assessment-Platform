"use client";

import { useState, useMemo } from "react";
import { useExamStore } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Clock,
  FileText,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12];

export default function CandidateDashboard() {
  const { exams, hasSubmitted } = useExamStore();
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [showPerPageDropdown, setShowPerPageDropdown] = useState(false);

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

  return (
    <AppShell headerTitle="Dashboard">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-heading">Online Tests</h2>
          <div
            className="relative flex w-[621px] items-center justify-between rounded-lg p-px"
            style={{
              background:
                "linear-gradient(90.22deg, #A086F7 0.84%, #ECDBFF 15.72%, #BAA9F2 74.13%, #B199FF 100%)",
              boxShadow: "2px 2px 6px 0px #497BF13D",
            }}
          >
            <Input
              placeholder="Search by exam title"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-12 w-full rounded-lg border-0 bg-white px-3 py-2 pr-12"
            />
            <button className="absolute right-px top-px flex h-[calc(100%-2px)] w-12 items-center justify-center rounded-r-[7px] text-primary-foreground">
              <Image
                src="/images/ai-search.svg"
                fill
                alt="search icon"
                className="p-1"
              />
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
                    <h3 className="mb-4 text-xl font-semibold text-heading">
                      {exam.title}
                    </h3>
                    <div className="mb-4 flex items-center gap-6 text-sm text-body">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        Duration:{" "}
                        <strong className="text-foreground">
                          {exam.duration} min
                        </strong>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-4 w-4" />
                        Question:{" "}
                        <strong className="text-foreground">
                          {exam.questions.length}
                        </strong>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <XCircle className="h-4 w-4" />
                        Negative Marking:{" "}
                        <strong className="text-foreground">
                          {exam.negativeMarking}/wrong
                        </strong>
                      </span>
                    </div>
                    {submitted ? (
                      <Link href={`/candidate/exam/${exam.id}/results`}>
                        <Button
                          variant="outline"
                          className="border-success text-success font-semibold hover:bg-green-50 text-sm w-[140px]"
                        >
                          View Results
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/candidate/exam/${exam.id}`}>
                        <Button
                          variant="outline"
                          className="border-primary text-primary font-semibold hover:bg-primary-light text-sm w-[140px]"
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
                  className="flex h-8 w-8 items-center justify-center rounded border text-caption hover:bg-surface-hover disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="flex h-8 min-w-[2rem] items-center justify-center rounded border bg-white px-2 text-sm">
                  {page}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded border text-caption hover:bg-surface-hover disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex items-center gap-2 text-sm text-body">
                <span>Online Test Per Page</span>
                <button
                  onClick={() => setShowPerPageDropdown(!showPerPageDropdown)}
                  className="flex items-center gap-1 rounded border bg-white px-2 py-1 text-sm"
                >
                  {perPage} <ChevronUp className="h-3 w-3" />
                </button>
                {showPerPageDropdown && (
                  <div className="absolute bottom-full right-0 mb-1 rounded bg-white shadow-md">
                    {ITEMS_PER_PAGE_OPTIONS.map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          setPerPage(n);
                          setPage(1);
                          setShowPerPageDropdown(false);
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
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-20">
            <p className="text-body">No exams available at the moment.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
