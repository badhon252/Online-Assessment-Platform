"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useExamStore } from "@/store/exam.store";
import { useAuthStore } from "@/store/auth.store";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import QuestionSetsStep from "@/features/employer/components/QuestionSetsStep";

export default function ExamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getExamById } = useExamStore();
  const { user, isAuthenticated } = useAuthStore();
  const examId = params.id as string;
  const exam = getExamById(examId);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "employer") {
      router.replace("/employer/login");
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== "employer") return null;

  if (!exam) {
    return (
      <AppShell headerTitle="Online Test">
        <div className="mx-auto max-w-[1440px] px-6 py-8">
          <div className="rounded-xl border bg-white p-10 text-center">
            <p className="text-gray-500">Exam not found.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push("/employer/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell headerTitle="Online Test">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">
              Manage Online Test
            </h2>
          </div>

          {/* Stepper */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-[#6c3bfa]">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#6c3bfa] text-xs font-medium text-white">
                  <CheckCircle className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-medium">Basic Info</span>
              </div>
              <div className="h-px w-20 bg-gray-300" />
              <div className="flex items-center gap-2 text-[#6c3bfa]">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#6c3bfa] text-xs font-medium text-white">
                  <CheckCircle className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-medium">Questions Sets</span>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/employer/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>

          {/* Question Sets management */}
          <QuestionSetsStep examId={examId} />
        </div>
      </div>
    </AppShell>
  );
}
