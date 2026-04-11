"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Exam,
  Question,
  ExamSubmission,
  ExamDraft,
  PendingSubmission,
} from "./types";

// Collision-resistant ID: timestamp prefix + random suffix
const genId = () =>
  Date.now().toString(36) +
  "-" +
  crypto.getRandomValues(new Uint32Array(1))[0].toString(36);

interface ExamStore {
  exams: Exam[];
  submissions: ExamSubmission[];
  drafts: ExamDraft[];
  pendingSubmissions: PendingSubmission[];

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
  getSubmission: (
    examId: string,
    candidateId: string,
  ) => ExamSubmission | undefined;

  // Draft auto-save
  saveDraft: (draft: Omit<ExamDraft, "updatedAt">) => void;
  getDraft: (examId: string, candidateId: string) => ExamDraft | undefined;
  clearDraft: (examId: string, candidateId: string) => void;

  // Pending submission queue (offline retry)
  addPendingSubmission: (
    submission: Omit<ExamSubmission, "submittedAt">,
  ) => void;
  removePendingSubmission: (id: string) => void;
  getPendingSubmissions: () => PendingSubmission[];
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      exams: [],
      submissions: [],
      drafts: [],
      pendingSubmissions: [],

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

      getSubmission: (examId, candidateId) => {
        return get().submissions.find(
          (s) => s.examId === examId && s.candidateId === candidateId,
        );
      },

      // --- Draft auto-save ---
      saveDraft: (draft) => {
        set((state) => {
          const idx = state.drafts.findIndex(
            (d) =>
              d.examId === draft.examId && d.candidateId === draft.candidateId,
          );
          const entry: ExamDraft = {
            ...draft,
            updatedAt: new Date().toISOString(),
          };
          if (idx >= 0) {
            const updated = [...state.drafts];
            updated[idx] = entry;
            return { drafts: updated };
          }
          return { drafts: [...state.drafts, entry] };
        });
      },

      getDraft: (examId, candidateId) => {
        return get().drafts.find(
          (d) => d.examId === examId && d.candidateId === candidateId,
        );
      },

      clearDraft: (examId, candidateId) => {
        set((state) => ({
          drafts: state.drafts.filter(
            (d) => !(d.examId === examId && d.candidateId === candidateId),
          ),
        }));
      },

      // --- Pending submission queue ---
      addPendingSubmission: (submission) => {
        const id = genId();
        set((state) => ({
          pendingSubmissions: [
            ...state.pendingSubmissions,
            {
              id,
              submission,
              createdAt: new Date().toISOString(),
              retryCount: 0,
            },
          ],
        }));
      },

      removePendingSubmission: (id) => {
        set((state) => ({
          pendingSubmissions: state.pendingSubmissions.filter(
            (p) => p.id !== id,
          ),
        }));
      },

      getPendingSubmissions: () => {
        return get().pendingSubmissions;
      },
    }),
    {
      name: "exam-store",
    },
  ),
);
