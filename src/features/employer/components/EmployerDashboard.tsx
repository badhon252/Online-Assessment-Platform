"use client";

import { useCallback } from "react";
import { useExamStore } from "@/shared/exam";
import { useSearchAndPagination } from "@/shared/hooks/useSearchAndPagination";
import AppShell from "@/components/layout/AppShell";
import { SearchBar, PaginationControls, EmptyState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Users, FileText, Clock } from "lucide-react";
import Link from "next/link";
import type { Exam } from "@/shared/exam";

export default function EmployerDashboard() {
  const { exams } = useExamStore();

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
    filteredItems,
    paginatedItems,
    totalPages,
  } = useSearchAndPagination({ items: exams, searchFn });

  return (
    <AppShell headerTitle="Online Test">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-heading">Online Tests</h2>
          <div className="flex items-center gap-4">
            <SearchBar value={search} onChange={setSearch} />
            <Link href="/employer/test/create">
              <Button className="h-10 bg-primary px-5 text-primary-foreground hover:bg-primary-hover">
                Create Online Test
              </Button>
            </Link>
          </div>
        </div>

        {/* Empty state */}
        {exams.length === 0 && (
          <EmptyState
            title="No Online Test Available"
            description="Currently, there are no online tests available. Please check back later for updates."
            imageSrc="/images/no-data.png"
          />
        )}

        {/* Exam cards grid */}
        {filteredItems.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {paginatedItems.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <h3 className="mb-4 text-base font-semibold text-heading">
                    {exam.title}
                  </h3>
                  <div className="mb-4 flex items-center gap-6 text-sm text-body">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      Candidates:{" "}
                      <strong className="text-foreground">
                        {exam.totalCandidates.toLocaleString() || "Not Set"}
                      </strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-4 w-4" />
                      Question Set:{" "}
                      <strong className="text-foreground">
                        {exam.totalQuestionSets || "Not Set"}
                      </strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      Exam Slots:{" "}
                      <strong className="text-foreground">
                        {exam.totalSlots || "Not Set"}
                      </strong>
                    </span>
                  </div>
                  <Link href={`/employer/test/${exam.id}`}>
                    <Button
                      variant="outline"
                      className="border-primary text-primary hover:bg-primary-light"
                    >
                      View Candidates
                    </Button>
                  </Link>
                </div>
              ))}
            </div>

            <PaginationControls
              page={page}
              totalPages={totalPages}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={setPerPage}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
