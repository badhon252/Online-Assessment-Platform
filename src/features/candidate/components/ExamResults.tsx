"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useExamStore, calculateExamResult } from "@/shared/exam";
import { useAuthStore } from "@/features/auth/store";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import RichTextDisplay from "@/components/ui/rich-text-display";
import { FaCircleCheck } from "react-icons/fa6";

import {
  XCircle,
  MinusCircle,
  Clock,
  ArrowLeft,
  Trophy,
  AlertTriangle,
} from "lucide-react";
import type { QuestionResult } from "@/shared/exam";

function ScoreCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white p-4">
      <div className={`rounded-full p-2 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-body">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}

function QuestionResultCard({
  result,
  index,
}: {
  result: QuestionResult;
  index: number;
}) {
  const { question, candidateAnswer, isCorrect, isSkipped, scoreAwarded } =
    result;

  const statusIcon = isSkipped ? (
    <MinusCircle className="h-5 w-5 text-body" />
  ) : isCorrect === null ? (
    <Clock className="h-5 w-5 text-warning-text" />
  ) : isCorrect ? (
    <FaCircleCheck className="h-5 w-5 text-success" />
  ) : (
    <XCircle className="h-5 w-5 text-danger" />
  );

  const statusLabel = isSkipped
    ? "Skipped"
    : isCorrect === null
      ? "Pending Review"
      : isCorrect
        ? "Correct"
        : "Incorrect";

  const statusBg = isSkipped
    ? "bg-surface"
    : isCorrect === null
      ? "bg-warning-bg text-warning-text"
      : isCorrect
        ? "bg-green-50 text-success"
        : "bg-red-50 text-danger";

  // Get the correct answer display text
  const getCorrectAnswerDisplay = () => {
    if (question.type === "text") {
      return question.correctAnswer ? (
        <RichTextDisplay html={question.correctAnswer} className="inline" />
      ) : (
        <span className="italic text-body">Manual review required</span>
      );
    }

    const correctOptions = question.options.filter((o) => o.isCorrect);
    if (correctOptions.length === 0) return null;
    return correctOptions.map((o) => o.text).join(", ");
  };

  // Get the candidate's answer display text
  const getCandidateAnswerDisplay = () => {
    if (isSkipped) return <span className="italic text-body">No answer</span>;

    if (question.type === "text") {
      return (
        <RichTextDisplay html={candidateAnswer as string} className="inline" />
      );
    }

    if (question.type === "radio") {
      const selected = question.options.find((o) => o.id === candidateAnswer);
      return selected?.text ?? "Unknown";
    }

    if (question.type === "checkbox") {
      const selectedIds = candidateAnswer as string[];
      const selectedOptions = question.options.filter((o) =>
        selectedIds.includes(o.id),
      );
      return selectedOptions.map((o) => o.text).join(", ") || "None";
    }

    return "Unknown";
  };

  return (
    <div className="rounded-xl border bg-white p-5">
      {/* Question header */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-2 text-base font-semibold">
          <span className="shrink-0">Q{index + 1}.</span>
          <RichTextDisplay html={question.title} className="inline" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {statusIcon}
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-medium ${statusBg}`}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Answer comparison */}
      <div className="space-y-3 text-sm">
        <div className="rounded-lg bg-surface p-3">
          <p className="mb-1 font-medium text-body">Your Answer:</p>
          <div
            className={
              isSkipped
                ? ""
                : isCorrect
                  ? "text-success"
                  : isCorrect === false
                    ? "text-danger"
                    : ""
            }
          >
            {getCandidateAnswerDisplay()}
          </div>
        </div>

        {!isSkipped && isCorrect !== true && (
          <div className="rounded-lg bg-green-50 p-3">
            <p className="mb-1 font-medium text-body">Correct Answer:</p>
            <div className="text-success">{getCorrectAnswerDisplay()}</div>
          </div>
        )}
      </div>

      {/* Score */}
      <div className="mt-3 text-right text-sm text-body">
        Score:{" "}
        <span
          className={`font-semibold ${scoreAwarded > 0 ? "text-success" : scoreAwarded < 0 ? "text-danger" : ""}`}
        >
          {scoreAwarded > 0 ? "+" : ""}
          {scoreAwarded}
        </span>{" "}
        / {question.score}
      </div>
    </div>
  );
}

export default function ExamResults() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;
  const { getExamById, getSubmission } = useExamStore();
  const { user } = useAuthStore();

  const exam = getExamById(examId);
  const submission = user ? getSubmission(examId, user.id) : undefined;

  const result = useMemo(() => {
    if (!exam || !submission) return null;
    return calculateExamResult(exam, submission.answers);
  }, [exam, submission]);

  if (!exam || !user || !submission || !result) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1440px] px-6 py-16">
          <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-16">
            <AlertTriangle className="mb-4 h-12 w-12 text-warning-text" />
            <h3 className="mb-2 text-lg font-semibold">
              Results Not Available
            </h3>
            <p className="mb-6 text-sm text-body">
              No submission found for this exam.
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

  const percentageColor =
    result.percentage >= 70
      ? "text-success"
      : result.percentage >= 40
        ? "text-warning-text"
        : "text-danger";

  return (
    <AppShell headerTitle="Exam Results">
      <div className="mx-auto max-w-[900px] px-6 py-8">
        {/* Back button */}
        <button
          onClick={() => router.push("/candidate/dashboard")}
          className="mb-6 flex items-center gap-1.5 text-sm text-body hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-6 rounded-xl border bg-white p-6">
          <h2 className="mb-1 text-2xl font-semibold text-heading">
            {exam.title}
          </h2>
          <p className="mb-6 text-sm text-body">
            Submitted on{" "}
            {new Date(submission.submittedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          {/* Score overview */}
          <div className="mb-6 flex items-center justify-center gap-6 rounded-xl bg-surface p-6">
            <Trophy className={`h-12 w-12 ${percentageColor}`} />
            <div className="text-center">
              <p className={`text-4xl font-bold ${percentageColor}`}>
                {result.percentage}%
              </p>
              <p className="text-sm text-body">
                {result.totalScore} / {result.maxScore} points
              </p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ScoreCard
              label="Correct"
              value={result.correctCount}
              icon={FaCircleCheck}
              color="bg-green-50 text-success"
            />
            <ScoreCard
              label="Incorrect"
              value={result.incorrectCount}
              icon={XCircle}
              color="bg-red-50 text-danger"
            />
            <ScoreCard
              label="Skipped"
              value={result.skippedCount}
              icon={MinusCircle}
              color="bg-gray-100 text-body"
            />
            {result.pendingReviewCount > 0 && (
              <ScoreCard
                label="Pending Review"
                value={result.pendingReviewCount}
                icon={Clock}
                color="bg-warning-bg text-warning-text"
              />
            )}
          </div>

          {/* Behavioral stats */}
          {(submission.tabSwitchCount > 0 ||
            submission.fullscreenExitCount > 0) && (
            <div className="mt-4 rounded-lg border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning-text">
              <p className="font-medium">Behavioral Notes</p>
              <ul className="mt-1 list-inside list-disc">
                {submission.tabSwitchCount > 0 && (
                  <li>Tab switches: {submission.tabSwitchCount}</li>
                )}
                {submission.fullscreenExitCount > 0 && (
                  <li>Fullscreen exits: {submission.fullscreenExitCount}</li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Question-by-question breakdown */}
        <h3 className="mb-4 text-lg font-semibold text-heading">
          Question-by-Question Review
        </h3>
        <div className="space-y-4">
          {result.questionResults.map((qr, i) => (
            <QuestionResultCard key={qr.questionId} result={qr} index={i} />
          ))}
        </div>

        {/* Bottom action */}
        <div className="mt-8 flex justify-center">
          <Button
            variant="outline"
            onClick={() => router.push("/candidate/dashboard")}
            className="border-primary text-primary font-semibold hover:bg-primary-light w-[200px]"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
