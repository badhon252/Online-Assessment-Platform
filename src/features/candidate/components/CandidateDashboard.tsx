"use client";

import { useMemo, useCallback } from "react";
import { useExamStore } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import { useSearchAndPagination } from "@/shared/hooks/useSearchAndPagination";
import AppShell from "@/components/layout/AppShell";
import { SearchBar, PaginationControls, EmptyState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Clock, FileText, XCircle } from "lucide-react";
import Link from "next/link";
import type { Exam } from "@/shared/exam";

export default function CandidateDashboard() {
  const { exams, hasSubmitted } = useExamStore();
  const { user } = useAuthStore();

  // Only show exams that have questions
  const availableExams = useMemo(() => {
    return exams.filter((e) => e.questions.length > 0);
  }, [exams]);

  const searchFn = useCallback(
    (exam: Exam, query: string) => exam.title.toLowerCase().includes(query),
    [],
  );

  const {
    search,
    setSearch,
    page,
    setPage,
    perPage,
    setPerPage,
    paginatedItems,
    filteredItems,
    totalPages,
  } = useSearchAndPagination({ items: availableExams, searchFn });

  return (
    <AppShell headerTitle="Dashboard">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-heading">Online Tests</h2>
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {/* Exam cards grid */}
        {filteredItems.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {paginatedItems.map((exam) => {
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

            <PaginationControls
              page={page}
              totalPages={totalPages}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={setPerPage}
            />
          </>
        ) : (
          <EmptyState
            title="No Exams Available"
            description="No exams available at the moment."
          />
        )}
      </div>
    </AppShell>
  );
}
