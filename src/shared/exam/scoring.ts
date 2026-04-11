import type { Exam, CandidateAnswer, Question } from "./types";

export interface QuestionResult {
  questionId: string;
  question: Question;
  candidateAnswer: string | string[] | undefined;
  isCorrect: boolean | null; // null = pending review (text questions without a correct answer)
  isSkipped: boolean;
  scoreAwarded: number;
  maxScore: number;
}

export interface ExamResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  pendingReviewCount: number;
  questionResults: QuestionResult[];
}

function gradeQuestion(
  question: Question,
  answer: CandidateAnswer | undefined,
  negativeMarking: number,
): QuestionResult {
  const candidateAnswer = answer?.answer;
  const isSkipped =
    !candidateAnswer ||
    (Array.isArray(candidateAnswer) && candidateAnswer.length === 0) ||
    (typeof candidateAnswer === "string" && candidateAnswer.trim() === "");

  if (isSkipped) {
    return {
      questionId: question.id,
      question,
      candidateAnswer: undefined,
      isCorrect: false,
      isSkipped: true,
      scoreAwarded: 0,
      maxScore: question.score,
    };
  }

  switch (question.type) {
    case "radio": {
      const correctOption = question.options.find((o) => o.isCorrect);
      const isCorrect = correctOption?.id === candidateAnswer;
      return {
        questionId: question.id,
        question,
        candidateAnswer,
        isCorrect,
        isSkipped: false,
        scoreAwarded: isCorrect ? question.score : negativeMarking,
        maxScore: question.score,
      };
    }

    case "checkbox": {
      const correctIds = new Set(
        question.options.filter((o) => o.isCorrect).map((o) => o.id),
      );
      const selectedIds = new Set(candidateAnswer as string[]);
      const isCorrect =
        correctIds.size === selectedIds.size &&
        [...correctIds].every((id) => selectedIds.has(id));
      return {
        questionId: question.id,
        question,
        candidateAnswer,
        isCorrect,
        isSkipped: false,
        scoreAwarded: isCorrect ? question.score : negativeMarking,
        maxScore: question.score,
      };
    }

    case "text": {
      // Text questions with a sample answer: do a case-insensitive comparison
      // Text questions without a sample answer: mark as pending review
      if (!question.correctAnswer) {
        return {
          questionId: question.id,
          question,
          candidateAnswer,
          isCorrect: null,
          isSkipped: false,
          scoreAwarded: 0,
          maxScore: question.score,
        };
      }
      const normalise = (s: string) =>
        s
          .replace(/<[^>]*>/g, "")
          .trim()
          .toLowerCase();
      const isCorrect =
        normalise(candidateAnswer as string) ===
        normalise(question.correctAnswer);
      return {
        questionId: question.id,
        question,
        candidateAnswer,
        isCorrect,
        isSkipped: false,
        scoreAwarded: isCorrect ? question.score : negativeMarking,
        maxScore: question.score,
      };
    }
  }
}

export function calculateExamResult(
  exam: Exam,
  answers: CandidateAnswer[],
): ExamResult {
  const answerMap = new Map(answers.map((a) => [a.questionId, a]));

  const questionResults = exam.questions.map((q) =>
    gradeQuestion(q, answerMap.get(q.id), exam.negativeMarking),
  );

  const correctCount = questionResults.filter(
    (r) => r.isCorrect === true,
  ).length;
  const incorrectCount = questionResults.filter(
    (r) => r.isCorrect === false && !r.isSkipped,
  ).length;
  const skippedCount = questionResults.filter((r) => r.isSkipped).length;
  const pendingReviewCount = questionResults.filter(
    (r) => r.isCorrect === null,
  ).length;

  const totalScore = questionResults.reduce(
    (sum, r) => sum + r.scoreAwarded,
    0,
  );
  const maxScore = questionResults.reduce((sum, r) => sum + r.maxScore, 0);
  const percentage =
    maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return {
    totalScore,
    maxScore,
    percentage,
    correctCount,
    incorrectCount,
    skippedCount,
    pendingReviewCount,
    questionResults,
  };
}
