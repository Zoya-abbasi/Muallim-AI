import { getSupabaseClient } from "./supabaseClient";
import { fromDbSubject, toDbSubject } from "../data/subjects";
import type {
  AssessmentRecord,
  DifficultyLevel,
  LearningPlanRecord,
  PracticeRecord,
  QuestionType,
  QuizAttemptRecord,
  StudentProgressRecord,
  Subject,
  SubmittedAnswer,
  TutorConversationMessage,
} from "../types/domain";

/**
 * All reads and writes use the real Supabase tables (see supabase/schema.sql).
 * Row Level Security limits every query to the signed-in student.
 * Errors are thrown so pages can show them instead of an empty list.
 */
function client(userId: string) {
  const supabase = getSupabaseClient();
  return supabase && !userId.startsWith("local-preview-") ? supabase : null;
}

function check(error: { message: string } | null, what: string) {
  if (error) throw new Error(`Could not ${what}: ${error.message}`);
}

/** jsonb columns written by older workflow runs may hold a JSON string instead of an array. */
function asArray(value: unknown): any[] {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
}

const asStrings = (value: unknown) =>
  asArray(value).map((v) => (typeof v === "string" ? v : JSON.stringify(v)));

export async function fetchStudentProgress(userId: string): Promise<StudentProgressRecord[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("student_progress")
    .select("id, subject, average_score, completed_activities, improvement_notes, last_activity_at")
    .eq("student_id", userId);
  check(error, "load your progress");
  return (data ?? []).map((row) => ({
    id: String(row.id),
    subject: fromDbSubject(row.subject),
    averageScore: Math.round(Number(row.average_score) || 0),
    completedActivities: Number(row.completed_activities) || 0,
    improvementNotes: String(row.improvement_notes || ""),
    lastActivityAt: (row.last_activity_at as string) || null,
  }));
}

export async function fetchAssessments(userId: string): Promise<AssessmentRecord[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("assessments")
    .select(
      "id, subject, grade, topic, score_percentage, overall_performance, correct_answers, incorrect_answers, strong_topics, weak_topics, recommended_next_steps, created_at"
    )
    .eq("student_id", userId)
    .order("created_at", { ascending: false });
  check(error, "load your assessments");
  return (data ?? []).map((row) => {
    const correct = asArray(row.correct_answers).length;
    return {
      id: String(row.id),
      subject: fromDbSubject(row.subject),
      grade: String(row.grade || ""),
      topic: String(row.topic || ""),
      scorePercent: Number(row.score_percentage) || 0,
      correctCount: correct,
      totalQuestions: correct + asArray(row.incorrect_answers).length,
      feedback: String(row.overall_performance || ""),
      strengths: asStrings(row.strong_topics),
      weaknesses: asStrings(row.weak_topics),
      nextSteps: asStrings(row.recommended_next_steps),
      createdAt: String(row.created_at),
    };
  });
}

export async function fetchLearningPlans(userId: string): Promise<LearningPlanRecord[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("learning_plans")
    .select(
      "id, subject, duration, learning_objectives, daily_schedule, recommended_exercises, weekly_progress_targets, revision_strategy, created_at"
    )
    .eq("student_id", userId)
    .order("created_at", { ascending: false });
  check(error, "load your learning plans");
  return (data ?? []).map((row) => {
    const subject = fromDbSubject(row.subject);
    return {
      id: String(row.id),
      subject,
      title: `${String(row.subject)} study plan`,
      durationLabel: String(row.duration || ""),
      objectives: asStrings(row.learning_objectives),
      schedule: asArray(row.daily_schedule).map((d, index) => ({
        day: `Day ${d?.day ?? index + 1}`,
        focus: String(d?.topic ?? d?.focus ?? ""),
        tasks: [d?.activity, ...asArray(d?.practice_tasks ?? d?.tasks)].filter(Boolean).map(String),
      })),
      recommendedExercises: asStrings(row.recommended_exercises),
      weeklyTargets: asStrings(row.weekly_progress_targets),
      revisionStrategy: String(row.revision_strategy || ""),
      createdAt: String(row.created_at),
    };
  });
}

export async function fetchQuizAttempts(userId: string): Promise<QuizAttemptRecord[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select(
      "id, practice_record_id, subject, topic, total_questions, correct_answers, score_percentage, completed_at"
    )
    .eq("student_id", userId)
    .order("completed_at", { ascending: false });
  check(error, "load your quiz attempts");
  return (data ?? []).map((row) => ({
    id: String(row.id),
    practiceRecordId: (row.practice_record_id as string) || null,
    subject: fromDbSubject(row.subject),
    topic: String(row.topic || ""),
    totalQuestions: Number(row.total_questions) || 0,
    correctCount: Number(row.correct_answers) || 0,
    scorePercent: Number(row.score_percentage) || 0,
    attemptedAt: String(row.completed_at),
  }));
}

export async function fetchPracticeRecords(userId: string): Promise<PracticeRecord[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const [{ data, error }, attempts] = await Promise.all([
    supabase
      .from("practice_records")
      .select("id, subject, topic, difficulty, question_type, questions, created_at")
      .eq("student_id", userId)
      .order("created_at", { ascending: false }),
    fetchQuizAttempts(userId),
  ]);
  check(error, "load your practice history");
  return (data ?? []).map((row) => {
    const attempt = attempts.find((a) => a.practiceRecordId === row.id); // newest first
    return {
      id: String(row.id),
      subject: fromDbSubject(row.subject),
      topic: String(row.topic || ""),
      difficulty: String(row.difficulty || "medium").toLowerCase() as DifficultyLevel,
      questionType: String(row.question_type || "multiple-choice") as QuestionType,
      totalQuestions: asArray(row.questions).length,
      correctCount: attempt?.correctCount ?? null,
      scorePercent: attempt?.scorePercent ?? null,
      createdAt: String(row.created_at),
    };
  });
}

/**
 * Recalculates one subject's progress row from the saved quiz attempts and assessments,
 * so the numbers always match the stored history.
 */
export async function refreshSubjectProgress(userId: string, subject: Subject, note: string) {
  const supabase = client(userId);
  if (!supabase) return;
  const name = toDbSubject(subject);
  const [quizzes, assessments] = await Promise.all([
    supabase.from("quiz_attempts").select("score_percentage").eq("student_id", userId).eq("subject", name),
    supabase.from("assessments").select("score_percentage").eq("student_id", userId).eq("subject", name),
  ]);
  check(quizzes.error, "update your progress");
  check(assessments.error, "update your progress");
  const scores = [...(quizzes.data ?? []), ...(assessments.data ?? [])].map(
    (r) => Number(r.score_percentage) || 0
  );
  const now = new Date().toISOString();
  const { error } = await supabase.from("student_progress").upsert(
    {
      student_id: userId,
      subject: name,
      completed_activities: scores.length,
      average_score: scores.length
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
        : 0,
      improvement_notes: note,
      last_activity_at: now,
      updated_at: now,
    },
    { onConflict: "student_id,subject" }
  );
  check(error, "update your progress");
}

export async function saveQuizAttempt(params: {
  userId: string;
  practiceRecordId: string | null;
  subject: Subject;
  topic: string;
  answers: SubmittedAnswer[];
}) {
  const supabase = client(params.userId);
  if (!supabase) throw new Error("Sign in with a real account to save quiz results.");
  const total = params.answers.length;
  const correct = params.answers.filter((a) => a.is_correct).length;
  const { error } = await supabase.from("quiz_attempts").insert({
    student_id: params.userId,
    practice_record_id: params.practiceRecordId,
    subject: toDbSubject(params.subject),
    topic: params.topic,
    total_questions: total,
    correct_answers: correct,
    incorrect_answers: total - correct,
    score_percentage: Math.round((correct / total) * 10000) / 100,
    submitted_answers: params.answers,
    completed_at: new Date().toISOString(),
  });
  check(error, "save your quiz result");
}

export async function fetchTutorHistory(userId: string): Promise<TutorConversationMessage[]> {
  const supabase = client(userId);
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("tutor_conversations")
    .select("id, subject, messages, updated_at")
    .eq("student_id", userId)
    .order("updated_at", { ascending: true });
  check(error, "load your tutor history");
  return (data ?? [])
    .flatMap((row) =>
      asArray(row.messages).map((m, index) => ({
        id: `${row.id}-${index}`,
        subject: fromDbSubject(row.subject),
        role: m?.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: String(m?.content || ""),
        createdAt: String(m?.created_at || row.updated_at),
      }))
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-60);
}

/** One conversation row per student and subject. The schema only allows the three subjects. */
export async function saveTutorExchange(
  userId: string,
  subject: Subject,
  exchange: { role: "user" | "assistant"; content: string }[]
) {
  const supabase = client(userId);
  if (!supabase) return;
  const name = toDbSubject(subject);
  const now = new Date().toISOString();
  const added = exchange.map((m) => ({ ...m, created_at: now }));
  const existing = await supabase
    .from("tutor_conversations")
    .select("id, messages")
    .eq("student_id", userId)
    .eq("subject", name)
    .order("updated_at", { ascending: false })
    .limit(1);
  check(existing.error, "save the conversation");
  const row = existing.data?.[0];
  const { error } = row
    ? await supabase
        .from("tutor_conversations")
        .update({ messages: [...asArray(row.messages), ...added], updated_at: now })
        .eq("id", row.id)
    : await supabase
        .from("tutor_conversations")
        .insert({ student_id: userId, subject: name, messages: added });
  check(error, "save the conversation");
}
