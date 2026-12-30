import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  ProgressBar,
  SubjectTag,
} from "../components/ui/DesignSystem";
import { GRADE_LEVELS, SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import { fetchAssessments, refreshSubjectProgress } from "../services/databaseService";
import { invokeAssessmentWorkflow } from "../services/workflowService";
import type {
  AssessmentQuestion,
  AssessmentRecord,
  Subject,
} from "../types/domain";

interface ActiveResult {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  nextSteps: string[];
  mistakes: { question: string; correct_answer: string; explanation: string }[];
}

export function AssessmentsPage() {
  const { profile } = useAuth();
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [grade, setGrade] = useState(profile?.grade || "Grade 10");
  const [topic, setTopic] = useState(SUBJECT_CONFIG.mathematics.topics[0]);

  const [history, setHistory] = useState<AssessmentRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActiveResult | null>(null);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setHistoryLoading(true);
      try {
        const rows = await fetchAssessments(profile.id);
        if (active) setHistory(rows);
      } catch (err) {
        if (active) setLoadError((err as Error).message);
      } finally {
        if (active) setHistoryLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  function handleSubjectChange(next: Subject) {
    setSubject(next);
    setTopic(SUBJECT_CONFIG[next].topics[0]);
    setErrorMsg(null);
  }

  async function handleStartAssessment(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setErrorMsg(null);
    setNotConfigured(false);
    setResult(null);
    setSubmitting(true);

    try {
      const response = await invokeAssessmentWorkflow({
        userId: profile.id,
        subject,
        grade,
        topic,
        mode: "generate",
      });

      if (response.error) {
        setErrorMsg(response.error);
        setNotConfigured(Boolean(response.notConfigured));
        return;
      }

      const raw = response.data as { questions?: AssessmentQuestion[] } | null;
      if (raw && Array.isArray(raw.questions) && raw.questions.length > 0) {
        setQuestions(raw.questions);
        setAnswers({});
      } else {
        setErrorMsg(
          "The Student Assessment workflow responded without a questions array. Verify its JSON output format."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitAnswers() {
    if (!profile || questions.length === 0 || marking) return;
    setMarking(true);
    setErrorMsg(null);
    try {
      // The Student Assessment workflow scores the answers and saves the assessment row
      const response = await invokeAssessmentWorkflow({
        userId: profile.id,
        subject,
        grade,
        topic,
        mode: "submit",
        questions,
        answers: questions.map((q) => ({ questionId: q.id, answer: answers[q.id] || "" })),
      });
      const row = response.data as any;
      if (response.error || row?.score_percentage === undefined) {
        setErrorMsg(response.error || "The workflow did not return a score.");
        return;
      }
      const list = (v: unknown): any[] =>
        typeof v === "string" ? JSON.parse(v) : Array.isArray(v) ? v : [];
      const correct = list(row.correct_answers);
      const incorrect = list(row.incorrect_answers);
      const computed: ActiveResult = {
        scorePercent: Math.round(Number(row.score_percentage)),
        correctCount: correct.length,
        totalQuestions: correct.length + incorrect.length,
        feedback: String(row.overall_performance || ""),
        strengths: list(row.strong_topics),
        weaknesses: list(row.weak_topics),
        nextSteps: list(row.recommended_next_steps),
        mistakes: incorrect,
      };
      setResult(computed);
      await refreshSubjectProgress(
        profile.id,
        subject,
        computed.weaknesses.length
          ? `Work on: ${computed.weaknesses.join(", ")}`
          : `Last assessment: ${topic} (${computed.scorePercent}%)`
      );
      setHistory(await fetchAssessments(profile.id));
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setMarking(false);
    }
  }

  function resetSession() {
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setErrorMsg(null);
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">Assessments</h2>
        <p className="text-sm text-ink-secondary">
          Select a subject, grade, and topic to launch an assessment to get your AI-marked results.
        </p>
      </div>

      {/* Active Assessment Runner */}
      {questions.length > 0 && !result ? (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div className="space-y-1">
              <SubjectTag subject={subject} />
              <h3 className="font-display text-xl font-bold text-ink">{topic}</h3>
            </div>
            <div className="flex items-center gap-4 text-xs text-ink-muted">
              <span className="font-mono tabular-nums">
                {Object.keys(answers).length}/{questions.length} answered
              </span>
              <button
                type="button"
                onClick={resetSession}
                className="font-semibold text-coral hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>

          <ProgressBar
            value={(Object.keys(answers).length / questions.length) * 100}
            colorClass={SUBJECT_CONFIG[subject].barClass}
          />

          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="p-5 rounded-2xl bg-surface-subtle/60 border border-line space-y-3">
                <p className="text-sm font-semibold text-ink">
                  <span className="text-sky-brand font-mono mr-2">{idx + 1}.</span>
                  {q.question}
                </p>

                {q.options && q.options.length > 0 ? (
                  <div className="space-y-2">
                    {q.options.map((option) => {
                      const selected = answers[q.id] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: option }))}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                            selected
                              ? "bg-sky-soft border-sky-brand text-ink font-medium"
                              : "bg-surface border-line hover:border-line-strong text-ink-secondary"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type your answer..."
                    className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
                  />
                )}
              </div>
            ))}
          </div>

          <LoadError message={errorMsg} />

          <div className="flex justify-end">
            <Button
              size="lg"
              disabled={marking || Object.keys(answers).length < questions.length}
              onClick={() => void handleSubmitAnswers()}
            >
              {marking ? "Marking..." : "Submit Assessment"}
            </Button>
          </div>
        </Card>
      ) : result ? (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
            <div className="space-y-1">
              <SubjectTag subject={subject} />
              <h3 className="font-display text-2xl font-bold text-ink">
                Assessment Results: {topic}
              </h3>
              <p className="text-sm text-ink-secondary">{result.feedback}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-4xl font-bold text-sky-brand tabular-nums">
                {result.scorePercent}%
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                {result.correctCount} of {result.totalQuestions} correct
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-mint-soft border border-mint-border p-4 space-y-2">
              <p className="text-xs font-bold text-mint-deep inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Strengths
              </p>
              {result.strengths.length > 0 ? (
                <ul className="text-sm text-ink space-y-1 list-disc pl-5">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">Keep practicing to build confident areas.</p>
              )}
            </div>

            <div className="rounded-2xl bg-sun-soft border border-sun-border p-4 space-y-2">
              <p className="text-xs font-bold text-sun-deep inline-flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                Areas to Strengthen
              </p>
              {result.weaknesses.length > 0 ? (
                <ul className="text-sm text-ink space-y-1 list-disc pl-5">
                  {result.weaknesses.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">No weak areas flagged on this check.</p>
              )}
            </div>
          </div>

          {result.mistakes.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-ink uppercase tracking-wide">Review your mistakes</p>
              {result.mistakes.map((m, i) => (
                <div key={i} className="rounded-xl border border-line bg-surface-subtle/60 p-4 text-sm space-y-1">
                  <p className="font-semibold text-ink">{m.question}</p>
                  <p className="text-mint-deep text-xs">Correct answer: {m.correct_answer}</p>
                  <p className="text-ink-secondary text-xs">{m.explanation}</p>
                </div>
              ))}
            </div>
          )}

          {result.nextSteps.length > 0 && (
            <div className="rounded-xl bg-sky-soft/60 border border-sky-border p-4 text-sm text-ink-secondary">
              <strong className="text-ink font-semibold">Next steps:</strong>
              <ul className="list-disc pl-5 mt-1">
                {result.nextSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          <LoadError message={errorMsg} />

          <div className="flex flex-wrap gap-3">
            <Button onClick={resetSession}>
              <RotateCcw className="w-4 h-4" />
              Take Another Assessment
            </Button>
          </div>
        </Card>
      ) : (
        /* Setup Form */
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleStartAssessment} className="space-y-6">
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-ink">1. Choose Subject</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SUBJECT_LIST.map((id) => {
                  const cfg = SUBJECT_CONFIG[id];
                  const active = subject === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSubjectChange(id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? `${cfg.bgClass} ${cfg.borderClass} ring-2 ring-offset-1 ring-sky-brand/25`
                          : "bg-surface border-line hover:bg-surface-subtle"
                      }`}
                    >
                      <p className="font-display font-bold text-sm text-ink">{cfg.name}</p>
                      <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">
                        {cfg.topics.length} topics available
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs font-semibold text-ink">
                2. Grade Level
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
                >
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-semibold text-ink">
                3. Topic
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
                >
                  {SUBJECT_CONFIG[subject].topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {errorMsg && (
              <div
                className={`rounded-2xl border p-4 flex items-start gap-3 text-xs leading-relaxed ${
                  notConfigured
                    ? "bg-sun-soft border-sun-border text-sun-deep"
                    : "bg-coral-soft border-coral-border text-coral"
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-0.5">
                    {notConfigured
                      ? "n8n Student Assessment workflow not connected"
                      : "Could not start assessment"}
                  </p>
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}

            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? "Generating Assessment..." : "Start Assessment"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      )}

      {/* Past Assessments from Supabase */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-ink">Past Assessments</h3>
        <LoadError message={loadError} />
        {historyLoading ? (
          <Card className="p-6 text-sm text-ink-muted">Loading assessment history...</Card>
        ) : history.length > 0 ? (
          <Card className="divide-y divide-line">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <SubjectTag subject={item.subject} />
                  <p className="font-display font-bold text-base text-ink">{item.topic}</p>
                  <p className="text-xs text-ink-muted">
                    {item.grade} · {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-display text-2xl font-bold text-ink tabular-nums">
                    {Math.round(item.scorePercent)}%
                  </p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {item.correctCount}/{item.totalQuestions} correct
                  </p>
                </div>
              </div>
            ))}
          </Card>
        ) : (
          <EmptyState
            title="No completed assessments yet"
            description="Your completed assessment results, strengths, and areas to improve will appear here."
          />
        )}
      </section>
    </div>
  );
}
