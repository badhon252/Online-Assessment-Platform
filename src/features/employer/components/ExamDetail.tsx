"use client";

import { useParams, useRouter } from "next/navigation";
import { useExamStore } from "@/shared/exam";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/shared";
import QuestionSetsStep from "./QuestionSetsStep";

const STEPS = [{ label: "Basic Info" }, { label: "Questions Sets" }];

export default function ExamDetail() {
  const params = useParams();
  const router = useRouter();
  const { getExamById } = useExamStore();
  const examId = params.id as string;
  const exam = getExamById(examId);

  if (!exam) {
    return (
      <AppShell headerTitle="Online Test">
        <div className="mx-auto max-w-[1440px] px-6 py-8">
          <div className="rounded-xl border bg-white p-10 text-center">
            <p className="text-body">Exam not found.</p>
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
        <div className="rounded-xl border bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-heading">
              Manage Online Test
            </h2>
          </div>

          {/* Stepper */}
          <div className="mb-8 flex items-center justify-between">
            <Stepper steps={STEPS} currentStep={3} allCompleted />
            <Button
              variant="outline"
              onClick={() => router.push("/employer/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
        {/* Question Sets management */}
        <QuestionSetsStep examId={examId} />
      </div>
    </AppShell>
  );
}
