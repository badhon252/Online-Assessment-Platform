export type QuestionType = "radio" | "checkbox" | "text";

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  score: number;
  options: QuestionOption[];
  correctAnswer?: string; // for text type
}

export interface ExamSlot {
  id: string;
  startTime: string;
  endTime: string;
  duration: number; // minutes
}

export interface Exam {
  id: string;
  title: string;
  totalCandidates: number;
  totalSlots: number;
  totalQuestionSets: number;
  questionType: QuestionType;
  startTime: string;
  endTime: string;
  duration: number; // minutes per slot
  negativeMarking: number;
  questions: Question[];
  createdAt: string;
}

export interface CandidateAnswer {
  questionId: string;
  answer: string | string[]; // string for radio/text, string[] for checkbox
}

export interface ExamSubmission {
  examId: string;
  candidateId: string;
  answers: CandidateAnswer[];
  submittedAt: string;
  tabSwitchCount: number;
  fullscreenExitCount: number;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  refId: string;
}

/** Draft answers saved while an exam is in progress (auto-saved to localStorage). */
export interface ExamDraft {
  examId: string;
  candidateId: string;
  answers: Record<string, string | string[]>;
  currentIndex: number;
  tabSwitchCount: number;
  fullscreenExitCount: number;
  updatedAt: string;
}

/** A submission that failed to reach the server and should be retried. */
export interface PendingSubmission {
  id: string;
  submission: Omit<ExamSubmission, "submittedAt">;
  createdAt: string;
  retryCount: number;
}
