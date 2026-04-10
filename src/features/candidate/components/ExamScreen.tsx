"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useExamStore } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import { useExamTimer } from "@/features/candidate/hooks/useExamTimer";
import { useBehaviorTracking } from "@/features/candidate/hooks/useBehaviorTracking";
import { useOnlineStatus } from "@/features/candidate/hooks/useOnlineStatus";
import { useSubmissionRetry } from "@/features/candidate/hooks/useSubmissionRetry";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CheckCircle, Clock, WifiOff, XCircle } from "lucide-react";
import type { CandidateAnswer } from "@/shared/exam";

type ExamState = "active" | "timeout" | "completed";

export default function ExamScreen() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;
  const {
    getExamById,
    submitExam,
    hasSubmitted,
    saveDraft,
    getDraft,
    clearDraft,
    addPendingSubmission,
  } = useExamStore();
  const { user, isAuthenticated } = useAuthStore();
  const online = useOnlineStatus();

  // Flush any pending submissions from previous sessions when back online
  useSubmissionRetry();

  const exam = getExamById(examId);

  // Restore draft via lazy initializers — no effect needed
  const existingDraft = user ? getDraft(examId, user.id) : undefined;
  const [currentIndex, setCurrentIndex] = useState(
    () => existingDraft?.currentIndex ?? 0,
  );
  const [answers, setAnswers] = useState<Record<string, string | string[]>>(
    () => existingDraft?.answers ?? {},
  );
  const [examState, setExamState] = useState<ExamState>("active");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { tabSwitchCount, fullscreenExitCount, enterFullscreen } =
    useBehaviorTracking();

  // Use refs for values needed inside callbacks to avoid stale closures.
  // Synced via useEffect to comply with React 19's no-ref-writes-during-render rule.
  const answersRef = useRef(answers);
  const examStateRef = useRef(examState);
  const isSubmittingRef = useRef(isSubmitting);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => {
    examStateRef.current = examState;
  }, [examState]);
  useEffect(() => {
    isSubmittingRef.current = isSubmitting;
  }, [isSubmitting]);

  // Auto-save draft to store on every answer or navigation change
  useEffect(() => {
    if (!user || !examId || examState !== "active") return;
    saveDraft({
      examId,
      candidateId: user.id,
      answers,
      currentIndex,
      tabSwitchCount,
      fullscreenExitCount,
    });
  }, [
    answers,
    currentIndex,
    examId,
    user,
    examState,
    tabSwitchCount,
    fullscreenExitCount,
    saveDraft,
  ]);

  const doSubmit = useCallback(() => {
    if (!exam || !user || isSubmittingRef.current) return;
    setIsSubmitting(true);

    const candidateAnswers: CandidateAnswer[] = Object.entries(
      answersRef.current,
    ).map(([questionId, answer]) => ({ questionId, answer }));

    const payload = {
      examId: exam.id,
      candidateId: user.id,
      answers: candidateAnswers,
      tabSwitchCount,
      fullscreenExitCount,
    };

    if (navigator.onLine) {
      submitExam(payload);
    } else {
      // Queue for retry when connection returns
      addPendingSubmission(payload);
    }

    // Draft is no longer needed once submitted/queued
    clearDraft(exam.id, user.id);
  }, [
    exam,
    user,
    tabSwitchCount,
    fullscreenExitCount,
    submitExam,
    addPendingSubmission,
    clearDraft,
  ]);

  const handleTimeout = useCallback(() => {
    if (examStateRef.current === "active") {
      setExamState("timeout");
      doSubmit();
    }
  }, [doSubmit]);

  const { formattedTime } = useExamTimer({
    durationMinutes: exam?.duration || 30,
    onTimeout: handleTimeout,
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "candidate") {
      router.replace("/candidate/login");
      return;
    }
    if (exam && hasSubmitted(examId, user!.id)) {
      router.replace("/candidate/dashboard");
    }
  }, [isAuthenticated, user, exam, examId, hasSubmitted, router]);

  // Enter fullscreen on mount
  useEffect(() => {
    enterFullscreen();
  }, [enterFullscreen]);

  const handleManualSubmit = () => {
    if (isSubmitting) return;
    doSubmit();
    setExamState("completed");
  };

  if (!isAuthenticated || !exam || !user) return null;

  const currentQuestion = exam.questions[currentIndex];
  const totalQuestions = exam.questions.length;

  const handleRadioChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleCheckboxChange = (value: string) => {
    setAnswers((prev) => {
      const current = (prev[currentQuestion.id] as string[]) || [];
      const newVal = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [currentQuestion.id]: newVal };
    });
  };

  const handleTextChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleSaveAndContinue = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleManualSubmit();
    }
  };

  const handleSkip = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  // Timeout modal
  if (examState === "timeout") {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center p-4">
          <Dialog open={true} onOpenChange={() => {}}>
            <DialogContent
              showCloseButton={false}
              className="text-center sm:max-w-md"
            >
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative">
                  <Clock className="h-16 w-16 text-blue-500" />
                  <XCircle className="absolute -right-1 -bottom-1 h-7 w-7 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold">Timeout!</h3>
                <p className="text-sm text-gray-500">
                  Dear {user.name}, Your exam time has been finished. Thank you
                  for participating.
                </p>
                <Button
                  variant="outline"
                  onClick={() => router.push("/candidate/dashboard")}
                >
                  Back to Dashboard
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </AppShell>
    );
  }

  // Completed screen
  if (examState === "completed") {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1440px] px-6 py-16">
          <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-16">
            <CheckCircle className="mb-4 h-16 w-16 text-blue-500" />
            <h3 className="mb-2 text-xl font-semibold">Test Completed</h3>
            <p className="mb-6 text-center text-sm text-gray-500">
              Congratulations! {user.name}, You have completed your{" "}
              {exam.questionType === "radio" ? "MCQ" : ""} Exam for {exam.title}
              . Thank you for participating.
            </p>
            <Button
              variant="outline"
              onClick={() => router.push("/candidate/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Active exam
  return (
    <AppShell>
      <div className="mx-auto max-w-[1100px] px-6 py-8">
        {/* Offline banner */}
        {!online && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              You are offline. Your answers are being saved locally and will
              sync when your connection returns.
            </span>
          </div>
        )}

        {/* Question counter + Timer */}
        <div className="mb-6 flex items-center justify-between rounded-xl border bg-white px-6 py-4">
          <p className="text-base font-medium">
            Question ({currentIndex + 1}/{totalQuestions})
          </p>
          <div className="rounded-lg bg-[#f8f8fc] px-4 py-2 text-base font-semibold">
            {formattedTime} left
          </div>
        </div>

        {/* Question card */}
        <div className="rounded-xl border bg-white p-6">
          <p className="mb-6 text-base font-semibold">
            Q{currentIndex + 1}. {currentQuestion.title}
          </p>

          {/* Radio options */}
          {currentQuestion.type === "radio" && (
            <div className="space-y-3">
              {currentQuestion.options.map((opt) => {
                const selected = answers[currentQuestion.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                      selected
                        ? "border-[#6c3bfa] bg-[#f5f3ff]"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${currentQuestion.id}`}
                      checked={selected}
                      onChange={() => handleRadioChange(opt.id)}
                      className="accent-[#6c3bfa]"
                    />
                    <span className="text-sm">{opt.text}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Checkbox options */}
          {currentQuestion.type === "checkbox" && (
            <div className="space-y-3">
              {currentQuestion.options.map((opt) => {
                const selected = (
                  (answers[currentQuestion.id] as string[]) || []
                ).includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                      selected
                        ? "border-[#6c3bfa] bg-[#f5f3ff]"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => handleCheckboxChange(opt.id)}
                      className="accent-[#6c3bfa]"
                    />
                    <span className="text-sm">{opt.text}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Text answer */}
          {currentQuestion.type === "text" && (
            <div className="rounded-lg border p-3">
              <textarea
                value={(answers[currentQuestion.id] as string) || ""}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Type questions here.."
                className="min-h-[120px] w-full resize-none text-sm outline-none"
              />
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex items-center justify-between">
            <Button variant="outline" onClick={handleSkip}>
              Skip this Question
            </Button>
            <Button
              onClick={handleSaveAndContinue}
              className="bg-[#6c3bfa] text-white hover:bg-[#5a2de0]"
            >
              {currentIndex === totalQuestions - 1
                ? "Submit"
                : "Save & Continue"}
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
