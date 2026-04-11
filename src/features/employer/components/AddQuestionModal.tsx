"use client";

import { useState } from "react";
import { useExamStore } from "@/shared/exam";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import RichTextEditor from "@/components/ui/rich-text-editor";
import type { Question, QuestionOption, QuestionType } from "@/shared/exam";

interface AddQuestionModalProps {
  examId: string;
  open: boolean;
  onClose: () => void;
  editingQuestion: Question | null;
}

const LABELS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function genOptId() {
  return Math.random().toString(36).substring(2, 9);
}

function defaultOptions(): QuestionOption[] {
  return [
    { id: genOptId(), label: "A", text: "", isCorrect: false },
    { id: genOptId(), label: "B", text: "", isCorrect: false },
    { id: genOptId(), label: "C", text: "", isCorrect: false },
  ];
}

function getInitialOptions(q: Question | null): QuestionOption[] {
  if (!q || q.type === "text") return q ? [] : defaultOptions();
  return q.options.length > 0 ? q.options : defaultOptions();
}

export default function AddQuestionModal({
  examId,
  open,
  onClose,
  editingQuestion,
}: AddQuestionModalProps) {
  // Use key-based remounting via the parent to reset state
  // The key is set on DialogContent based on editingQuestion?.id + open
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      {open && (
        <QuestionFormContent
          key={editingQuestion?.id ?? "new"}
          examId={examId}
          editingQuestion={editingQuestion}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

function QuestionFormContent({
  examId,
  editingQuestion,
  onClose,
}: {
  examId: string;
  editingQuestion: Question | null;
  onClose: () => void;
}) {
  const { addQuestion, updateQuestion } = useExamStore();

  const [title, setTitle] = useState(editingQuestion?.title ?? "");
  const [type, setType] = useState<QuestionType>(
    editingQuestion?.type ?? "radio",
  );
  const [score, setScore] = useState(editingQuestion?.score ?? 1);
  const [options, setOptions] = useState<QuestionOption[]>(
    getInitialOptions(editingQuestion),
  );
  const [textAnswer, setTextAnswer] = useState(
    editingQuestion?.correctAnswer ?? "",
  );

  const resetForm = () => {
    setTitle("");
    setType("radio");
    setScore(1);
    setOptions(defaultOptions());
    setTextAnswer("");
  };

  const handleTypeChange = (newType: QuestionType) => {
    setType(newType);
    if (newType === "text") {
      setOptions([]);
    } else if (options.length === 0) {
      setOptions(defaultOptions());
    }
    if (newType === "radio") {
      let foundFirst = false;
      setOptions((prev) =>
        prev.map((o) => {
          if (o.isCorrect && !foundFirst) {
            foundFirst = true;
            return o;
          }
          return { ...o, isCorrect: false };
        }),
      );
    }
  };

  const handleCorrectToggle = (optId: string) => {
    if (type === "radio") {
      setOptions((prev) =>
        prev.map((o) => ({ ...o, isCorrect: o.id === optId })),
      );
    } else {
      setOptions((prev) =>
        prev.map((o) =>
          o.id === optId ? { ...o, isCorrect: !o.isCorrect } : o,
        ),
      );
    }
  };

  const addOption = () => {
    if (options.length >= 8) return;
    setOptions((prev) => [
      ...prev,
      {
        id: genOptId(),
        label: LABELS[prev.length] || String(prev.length + 1),
        text: "",
        isCorrect: false,
      },
    ]);
  };

  const removeOption = (optId: string) => {
    setOptions((prev) => {
      const filtered = prev.filter((o) => o.id !== optId);
      return filtered.map((o, i) => ({
        ...o,
        label: LABELS[i] || String(i + 1),
      }));
    });
  };

  const updateOptionText = (optId: string, text: string) => {
    setOptions((prev) =>
      prev.map((o) => (o.id === optId ? { ...o, text } : o)),
    );
  };

  const handleSave = (addMore: boolean) => {
    if (!title.trim()) {
      toast.error("Question title is required");
      return;
    }

    if (type !== "text" && options.some((o) => !o.text.trim())) {
      toast.error("All options must have text");
      return;
    }

    const questionData = {
      title,
      type,
      score,
      options: type === "text" ? [] : options,
      correctAnswer: type === "text" ? textAnswer : undefined,
    };

    if (editingQuestion) {
      updateQuestion(examId, editingQuestion.id, questionData);
      toast.success("Question updated!");
    } else {
      addQuestion(examId, questionData);
      toast.success("Question added!");
    }

    if (addMore) {
      resetForm();
    } else {
      onClose();
    }
  };

  return (
    <DialogContent
      showCloseButton={false}
      className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
    >
      <DialogHeader>
        <DialogTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">
              {editingQuestion ? "Q" : "1"}
            </span>
            <span>Question {editingQuestion ? "" : "1"}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-body">Score:</span>
            <Input
              type="number"
              min={1}
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="h-8 w-16"
            />
            <Select
              value={type}
              onValueChange={(v) => handleTypeChange(v as QuestionType)}
            >
              <SelectTrigger className="h-8 w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="radio">Radio</SelectItem>
                <SelectItem value="checkbox">Checkbox</SelectItem>
                <SelectItem value="text">Text</SelectItem>
              </SelectContent>
            </Select>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-md text-caption hover:bg-surface-hover hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </DialogTitle>
      </DialogHeader>

      {/* Question Title */}
      <RichTextEditor
        content={title}
        onChange={setTitle}
        placeholder="Enter your question here..."
        editorClassName="min-h-[60px]"
      />

      {/* Options (for radio/checkbox) */}
      {type !== "text" && (
        <div className="space-y-4">
          {options.map((opt) => (
            <div key={opt.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">
                    {opt.label}
                  </span>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-body">
                    <input
                      type={type === "radio" ? "radio" : "checkbox"}
                      name="correct-answer"
                      checked={opt.isCorrect}
                      onChange={() => handleCorrectToggle(opt.id)}
                      className="accent-primary"
                    />
                    Set as correct answer
                  </label>
                </div>
                <button
                  onClick={() => removeOption(opt.id)}
                  className="text-caption hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 rounded-lg border bg-surface-hover p-3">
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => updateOptionText(opt.id, e.target.value)}
                  placeholder={`Option ${opt.label} text...`}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          ))}

          <button
            onClick={addOption}
            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Plus className="h-4 w-4" />
            Another options
          </button>
        </div>
      )}

      {/* Text answer */}
      {type === "text" && (
        <RichTextEditor
          content={textAnswer}
          onChange={setTextAnswer}
          placeholder="Sample answer (optional)..."
          editorClassName="min-h-[80px]"
        />
      )}

      {/* Buttons */}
      <div className="flex justify-center gap-4 pt-2">
        <Button
          variant="outline"
          className="min-w-[100px]"
          onClick={() => handleSave(false)}
        >
          Save
        </Button>
        {!editingQuestion && (
          <Button
            className="min-w-[140px] bg-primary text-primary-foreground hover:bg-primary-hover"
            onClick={() => handleSave(true)}
          >
            Save & Add More
          </Button>
        )}
      </div>
    </DialogContent>
  );
}
