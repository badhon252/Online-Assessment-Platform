"use client";

import { useState } from "react";
import { useExamStore } from "@/shared/exam";
import { Button } from "@/components/ui/button";
import type { Question } from "@/shared/exam";
import RichTextDisplay from "@/components/ui/rich-text-display";
import AddQuestionModal from "./AddQuestionModal";
import { FaCircleCheck } from "react-icons/fa6";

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
    <div className="mx-auto max-w-[954px]">
      {/* Questions list */}
      {exam.questions.length > 0 ? (
        <div className="">
          {exam.questions.map((question, index) => (
            <div
              key={question.id}
              className={`p-8 rounded-xl bg-white my-6 ${
                index !== exam.questions.length - 1 ? "border-b " : ""
              }`}
            >
              {/* Question header */}
              <div className="mb-5 flex items-center justify-between border-b pb-4">
                <h4 className="text-base font-semibold text-heading">
                  Question {index + 1}
                </h4>
                <div className="flex items-center text-sm text-body gap-4">
                  <span className="border-r border-gray-300 px-3 leading-none border rounded-xl p-2">
                    {getTypeLabel(question.type)}
                  </span>
                  <span className="pl-3 leading-none border rounded-xl p-2">
                    {question.score} pt
                  </span>
                </div>
              </div>

              {/* Question title */}
              <RichTextDisplay
                html={question.title}
                className="mb-5 font-semibold text-heading"
              />

              {/* Options for radio/checkbox */}
              {question.type !== "text" && (
                <div className="space-y-2">
                  {question.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm ${
                        opt.isCorrect ? "bg-[#F3F4F6]" : ""
                      }`}
                    >
                      <span>
                        {opt.label}. {opt.text}
                      </span>
                      {opt.isCorrect && (
                        <FaCircleCheck className="h-5 w-5 text-success" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Text answer display */}
              {question.type === "text" && question.correctAnswer && (
                <div className="text-sm leading-relaxed text-body">
                  <RichTextDisplay html={question.correctAnswer} />
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex items-center justify-between border-t pt-4">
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
      <div className="bg-white px-4 rounded-xl">
        {" "}
        <Button
          onClick={handleAddNew}
          className="mt-8 h-12 w-full rounded-lg bg-primary text-base text-primary-foreground hover:bg-primary-hover"
        >
          Add Question
        </Button>
      </div>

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
