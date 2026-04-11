"use client";

import { useState, useMemo } from "react";
import { useExamStore } from "@/shared/exam";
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
import Image from "next/image";

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12];

export default function EmployerDashboard() {
  const { exams } = useExamStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [showPerPageDropdown, setShowPerPageDropdown] = useState(false);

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

  return (
    <AppShell headerTitle="Online Test">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-heading ">Online Tests</h2>
          <div className="flex items-center gap-4">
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
            <Link href="/employer/test/create">
              <Button className="h-10 bg-primary px-5 text-primary-foreground hover:bg-primary-hover">
                Create Online Test
              </Button>
            </Link>
          </div>
        </div>

        {/* Empty state */}
        {exams.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl bg-white py-20">
            <div className="mb-4 flex h-20 w-24 items-center justify-center">
              <Image
                src={"/images/no-data.png"}
                alt="No data available"
                width={96}
                height={80}
              />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-heading">
              No Online Test Available
            </h3>
            <p className="text-sm text-body">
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
                  <div className="absolute bottom-full right-0 mb-1 rounded border bg-white shadow-md">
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
        )}
      </div>
    </AppShell>
  );
}
