export type Subject = "english" | "mathematics" | "computer-science";
export type TutorSubject = "general" | Subject;
export type DifficultyLevel = "easy" | "medium" | "hard";
export type QuestionType = "multiple-choice" | "short-answer" | "true-false";

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  grade: string;
  dailyGoal: number;
  isPreviewSession?: boolean;
  createdAt?: string;
}

export interface StudentProgressRecord {
  id: string;
  subject: Subject;
  averageScore: number;
  completedActivities: number;
  improvementNotes: string;
  lastActivityAt: string | null;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
  concept?: string;
}

export interface AssessmentRecord {
  id: string;
  subject: Subject;
  grade: string;
  topic: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  nextSteps: string[];
  createdAt: string;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface PracticeRecord {
  id: string;
  subject: Subject;
  topic: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  totalQuestions: number;
  /** Latest submitted score; null when the set was generated but never submitted. */
  correctCount: number | null;
  scorePercent: number | null;
  createdAt: string;
}

export interface LearningPlanScheduleDay {
  day: string;
  focus: string;
  tasks: string[];
}

export interface LearningPlanRecord {
  id: string;
  subject: Subject;
  title: string;
  durationLabel: string;
  objectives: string[];
  schedule: LearningPlanScheduleDay[];
  recommendedExercises: string[];
  weeklyTargets: string[];
  revisionStrategy: string;
  createdAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  practiceRecordId: string | null;
  subject: Subject;
  topic: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  attemptedAt: string;
}

export interface SubmittedAnswer {
  question_id: string;
  question: string;
  type: QuestionType;
  answer: string;
  correct_answer: string;
  is_correct: boolean;
}

export interface TutorConversationMessage {
  id: string;
  subject: TutorSubject;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  isError?: boolean;
}
