import { apiHeaders } from "./apiClient";
import type { AssessmentQuestion, DifficultyLevel, QuestionType, Subject } from "../types/domain";

export interface WorkflowResponse<T = unknown> {
  data: T | null;
  error: string | null;
  notConfigured?: boolean;
}

async function postWorkflow<T>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<WorkflowResponse<T>> {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: await apiHeaders(),
      body: JSON.stringify(payload),
    });

    const json = (await response.json()) as {
      result?: T;
      error?: string;
      code?: string;
    };

    if (!response.ok) {
      return {
        data: null,
        error: json.error || "Unable to complete the workflow request right now.",
        notConfigured: json.code === "WORKFLOW_NOT_CONFIGURED",
      };
    }

    return { data: (json.result as T) ?? null, error: null };
  } catch {
    return {
      data: null,
      error: "Network error while contacting the backend workflow server.",
    };
  }
}

export function invokeAssessmentWorkflow(params: {
  userId: string;
  subject: Subject;
  grade: string;
  topic: string;
  mode: "generate" | "submit";
  questions?: AssessmentQuestion[];
  answers?: { questionId: string; answer: string }[];
}) {
  return postWorkflow("/api/workflows/assessment", params);
}

export function invokeLearningPlanWorkflow(params: {
  userId: string;
  subject: Subject;
  grade: string;
  topic: string;
  duration: string;
  goals: string;
  strongTopics?: string[];
  weakTopics?: string[];
  scorePercentage?: number;
}) {
  return postWorkflow("/api/workflows/learning-plan", params);
}

export function invokePracticeWorkflow(params: {
  userId: string;
  subject: Subject;
  grade: string;
  topic: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
}) {
  return postWorkflow("/api/workflows/practice", params);
}

export function gradeShortAnswers(items: { id: string; question: string; reference: string; answer: string }[]) {
  return postWorkflow<{ id: string; correct: boolean }[]>("/api/grade", { items });
}
