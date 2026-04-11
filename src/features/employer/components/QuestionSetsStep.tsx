"use client";

import { useState } from "react";
import { useExamStore } from "@/shared/exam";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import type { Question } from "@/shared/exam";
import RichTextDisplay from "@/components/ui/rich-text-display";
import AddQuestionModal from "./AddQuestionModal";
import Link from "next/link";

interface QuestionSetsStepProps {
  examId: string;
}

export default function QuestionSetsStep({ examId }: QuestionSetsStepProps) {
  const { getExamById, removeQuestion } = useExamStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const exam = getExamById(examId);

  if (!exam) return null;

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingQuestion(null);
    setIsModalOpen(true);
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "radio":
        return "MCQ";
      case "checkbox":
        return "Checkbox";
      case "text":
        return "Text";
      default:
        return type;
    }
  };

  return (
    <div>
      {/* Questions list */}
      {exam.questions.length > 0 ? (
        <div className="space-y-6">
          {exam.questions.map((question, index) => (
            <div key={question.id} className="rounded-lg border bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-heading">
                  Question {index + 1}
                </h4>
                <div className="flex items-center gap-3 text-xs text-body">
                  <span>{getTypeLabel(question.type)}</span>
                  <span>{question.score} pt</span>
                </div>
              </div>

              <RichTextDisplay
                html={question.title}
                className="mb-4 font-medium text-heading"
              />

              {/* Options */}
              {question.type !== "text" && (
                <div className="space-y-2">
                  {question.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-sm ${
                        opt.isCorrect
                          ? "border-success-border bg-success-light"
                          : "border-divider"
                      }`}
                    >
                      <span>
                        {opt.label}. {opt.text}
                      </span>
                      {opt.isCorrect && (
                        <CheckCircle className="h-5 w-5 text-success" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Text answer display */}
              {question.type === "text" && question.correctAnswer && (
                <div className="rounded-lg border bg-surface-hover p-3 text-sm text-body">
                  <RichTextDisplay html={question.correctAnswer} />
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => handleEdit(question)}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => removeQuestion(examId, question.id)}
                  className="text-sm font-medium text-danger hover:underline"
                >
                  Remove From Exam
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Add Question button */}
      <Button
        onClick={handleAddNew}
        className="mt-6 h-12 w-full bg-primary text-base text-primary-foreground hover:bg-primary-hover"
      >
        Add Question
      </Button>

      {/* Back to Dashboard */}
      {exam.questions.length > 0 && (
        <div className="mt-4 flex justify-center">
          <Link href="/employer/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      )}

      {/* Modal */}
      <AddQuestionModal
        examId={examId}
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingQuestion(null);
        }}
        editingQuestion={editingQuestion}
      />
    </div>
  );
}
