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
