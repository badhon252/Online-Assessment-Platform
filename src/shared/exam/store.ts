"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Exam, Question, ExamSubmission } from "./types";

// Collision-resistant ID: timestamp prefix + random suffix
const genId = () =>
  Date.now().toString(36) +
  "-" +
  crypto.getRandomValues(new Uint32Array(1))[0].toString(36);

interface ExamStore {
  exams: Exam[];
  submissions: ExamSubmission[];

  // Employer actions
  addExam: (exam: Omit<Exam, "id" | "createdAt" | "questions">) => string;
  updateExam: (id: string, data: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  addQuestion: (examId: string, question: Omit<Question, "id">) => void;
  updateQuestion: (
    examId: string,
    questionId: string,
    question: Partial<Question>,
  ) => void;
  removeQuestion: (examId: string, questionId: string) => void;

  // Candidate actions
  submitExam: (submission: Omit<ExamSubmission, "submittedAt">) => void;
  getExamById: (id: string) => Exam | undefined;
  hasSubmitted: (examId: string, candidateId: string) => boolean;
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      exams: [],
      submissions: [],

      addExam: (examData) => {
        const id = genId();
        const newExam: Exam = {
          ...examData,
          id,
          questions: [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ exams: [...state.exams, newExam] }));
        return id;
      },

      updateExam: (id, data) => {
        set((state) => ({
          exams: state.exams.map((e) => (e.id === id ? { ...e, ...data } : e)),
        }));
      },

      deleteExam: (id) => {
        set((state) => ({
          exams: state.exams.filter((e) => e.id !== id),
        }));
      },

      addQuestion: (examId, question) => {
        const id = genId();
        set((state) => ({
          exams: state.exams.map((e) =>
            e.id === examId
              ? { ...e, questions: [...e.questions, { ...question, id }] }
              : e,
          ),
        }));
      },

      updateQuestion: (examId, questionId, question) => {
        set((state) => ({
          exams: state.exams.map((e) =>
            e.id === examId
              ? {
                  ...e,
                  questions: e.questions.map((q) =>
                    q.id === questionId ? { ...q, ...question } : q,
                  ),
                }
              : e,
          ),
        }));
      },

      removeQuestion: (examId, questionId) => {
        set((state) => ({
          exams: state.exams.map((e) =>
            e.id === examId
              ? {
                  ...e,
                  questions: e.questions.filter((q) => q.id !== questionId),
                }
              : e,
          ),
        }));
      },

      submitExam: (submission) => {
        // Guard: prevent duplicate submissions for the same exam + candidate
        const alreadySubmitted = get().submissions.some(
          (s) =>
            s.examId === submission.examId &&
            s.candidateId === submission.candidateId,
        );
        if (alreadySubmitted) return;

        set((state) => ({
          submissions: [
            ...state.submissions,
            { ...submission, submittedAt: new Date().toISOString() },
          ],
        }));
      },

      getExamById: (id) => {
        return get().exams.find((e) => e.id === id);
      },

      hasSubmitted: (examId, candidateId) => {
        return get().submissions.some(
          (s) => s.examId === examId && s.candidateId === candidateId,
        );
      },
    }),
    {
      name: "exam-store",
    },
  ),
);
