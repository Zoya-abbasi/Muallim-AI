import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  SubjectTag,
} from "../components/ui/DesignSystem";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import {
  fetchPracticeRecords,
  refreshSubjectProgress,
  saveQuizAttempt,
} from "../services/databaseService";
import { gradeShortAnswers, invokePracticeWorkflow } from "../services/workflowService";
import type {
  DifficultyLevel,
  PracticeQuestion,
  PracticeRecord,
  QuestionType,
  Subject,
  SubmittedAnswer,
} from "../types/domain";

export function PracticePage() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const initialSubjectParam = searchParams.get("subject") as Subject | null;
  const validInitialSubject: Subject =
    initialSubjectParam && SUBJECT_LIST.includes(initialSubjectParam)
      ? initialSubjectParam
      : "mathematics";

  const [subject, setSubject] = useState<Subject>(validInitialSubject);
  const [topic, setTopic] = useState(SUBJECT_CONFIG[validInitialSubject].topics[0]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [questionType, setQuestionType] = useState<QuestionType>("multiple-choice");

  const [records, setRecords] = useState<PracticeRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  // What the visible set was generated for (the dropdowns may change afterwards)
  const [activeSet, setActiveSet] = useState<{ recordId: string | null; subject: Subject; topic: string } | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoadingHistory(true);
      try {
        const rows = await fetchPracticeRecords(profile.id);
        if (active) setRecords(rows);
      } catch (err) {
        if (active) setLoadError((err as Error).message);
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  async function handleGenerate(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setErrorMsg(null);
    setNotConfigured(false);
    setSubmitted(false);
    setGenerating(true);

    try {
      const response = await invokePracticeWorkflow({
        userId: profile.id,
        subject,
        grade: profile.grade,
        topic,
        difficulty,
        questionType,
      });

      if (response.error) {
        setErrorMsg(response.error);
        setNotConfigured(Boolean(response.notConfigured));
        return;
      }

    const raw = response.data as any;

const questionList = Array.isArray(raw?.questions)
  ? raw.questions
  : Array.isArray(raw?.output?.questions)
  ? raw.output.questions
  : [];

const normalizedQuestions: PracticeQuestion[] = questionList.map(
  (q: any, index: number) => ({
    id: String(q.question_id ?? q.id ?? index + 1),
    prompt: String(q.question ?? q.prompt ?? ""),
    type: questionType,
    options:
      questionType === "true-false"
        ? ["True", "False"]
        : questionType === "short-answer"
        ? []
        : Array.isArray(q.options) ? q.options.map(String) : [],
    correctAnswer: String(q.correct_answer ?? q.correctAnswer ?? ""),
    explanation: String(q.explanation ?? ""),
  })
);

if (
  normalizedQuestions.length > 0 &&
  normalizedQuestions.every((q) => q.prompt && q.correctAnswer)
) {
  setQuestions(normalizedQuestions);
  setSelectedAnswers({});
  setResults({});
  setSubmitError(null);
  setActiveSet({ recordId: raw?.id ?? null, subject, topic });
} else {
  setQuestions([]);
  setErrorMsg("The workflow returned incomplete or invalid questions.");
}

      // The set is now saved, so show it in history straight away
      await reloadHistory();
    } finally {
      setGenerating(false);
    }
  }

  async function reloadHistory() {
    if (!profile) return;
    try {
      setRecords(await fetchPracticeRecords(profile.id));
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }

  async function handleSubmitAnswers() {
    if (!profile || !activeSet || saving) return;
    setSaving(true);
    setSubmitError(null);
    try {
      const norm = (v: string) => v.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!]$/, "");
      const marks: Record<string, boolean> = {};
      for (const q of questions) {
        marks[q.id] = norm(selectedAnswers[q.id] || "") === norm(q.correctAnswer);
      }

      // Written answers can be right in different words, so Gemini marks the non-identical ones
      const written = questions.filter((q) => q.type === "short-answer" && !marks[q.id]);
      if (written.length > 0) {
        const graded = await gradeShortAnswers(
          written.map((q) => ({
            id: q.id,
            question: q.prompt,
            reference: q.correctAnswer,
            answer: selectedAnswers[q.id] || "",
          }))
        );
        if (graded.error || !graded.data) {
          setSubmitError(graded.error || "Could not mark your written answers. Please try again.");
          return;
        }
        for (const g of graded.data) marks[g.id] = g.correct;
      }

      setResults(marks);
      setSubmitted(true);

      const answers: SubmittedAnswer[] = questions.map((q) => ({
        question_id: q.id,
        question: q.prompt,
        type: q.type,
        answer: selectedAnswers[q.id] || "",
        correct_answer: q.correctAnswer,
        is_correct: marks[q.id],
      }));
      const score = Math.round((answers.filter((a) => a.is_correct).length / answers.length) * 100);
      await saveQuizAttempt({
        userId: profile.id,
        practiceRecordId: activeSet.recordId,
        subject: activeSet.subject,
        topic: activeSet.topic,
        answers,
      });
      await refreshSubjectProgress(profile.id, activeSet.subject, `Last practice: ${activeSet.topic} (${score}%)`);
      await reloadHistory();
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">Practice</h2>
        <p className="text-sm text-ink-secondary">
          Customize subject, topic, difficulty, and format to get a fresh practice set.
        </p>
      </div>

      {/* Exercise Setup */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5 text-xs font-semibold text-ink">
              Subject
              <select
                value={subject}
                onChange={(e) => {
                  const s = e.target.value as Subject;
                  setSubject(s);
                  setTopic(SUBJECT_CONFIG[s].topics[0]);
                }}
                className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
              >
                {SUBJECT_LIST.map((id) => (
                  <option key={id} value={id}>
                    {SUBJECT_CONFIG[id].name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-ink">
              Topic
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

            <label className="block space-y-1.5 text-xs font-semibold text-ink">
              Difficulty
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-ink">
              Question Type
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
              >
                <option value="multiple-choice">Multiple Choice</option>
                <option value="short-answer">Short Answer</option>
                <option value="true-false">True / False</option>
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
                    ? "n8n Practice Generator workflow not connected"
                    : "Could not generate practice set"}
                </p>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          <Button type="submit" disabled={generating}>
            {generating ? "Generating Practice..." : "Generate Practice"}
          </Button>
        </form>
      </Card>

      {/* Active Questions */}
      {questions.length > 0 && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <SubjectTag subject={activeSet?.subject ?? subject} />
              <h3 className="font-display text-xl font-bold text-ink mt-1">{activeSet?.topic ?? topic}</h3>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => {
                setQuestions([]);
                setSelectedAnswers({});
                setSubmitted(false);
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Set
            </Button>
          </div>

          <div className="space-y-5">
            {questions.map((q, idx) => {
              const userVal = selectedAnswers[q.id] || "";
              const isCorrect = Boolean(results[q.id]);

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl border border-line bg-surface-subtle/50 space-y-3"
                >
                  <p className="text-sm font-semibold text-ink">
                    <span className="text-sky-brand font-mono mr-2">{idx + 1}.</span>
                    {q.prompt}
                  </p>

                  {q.options && q.options.length > 0 ? (
                    <div className="space-y-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                            submitted && opt === q.correctAnswer
                              ? "bg-mint-soft border-mint text-ink font-medium"
                              : submitted && userVal === opt && !isCorrect
                              ? "bg-coral-soft border-coral text-ink"
                              : userVal === opt
                              ? "bg-sky-soft border-sky-brand text-ink font-medium"
                              : "bg-surface border-line text-ink-secondary hover:border-line-strong"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      disabled={submitted}
                      value={userVal}
                      onChange={(e) =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Write your answer..."
                      className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl"
                    />
                  )}

                  {submitted && (
                    <div
                      className={`rounded-xl p-3.5 text-xs space-y-1 border ${
                        isCorrect
                          ? "bg-mint-soft border-mint-border text-mint-deep"
                          : "bg-coral-soft border-coral-border text-coral"
                      }`}
                    >
                      <p className="font-bold inline-flex items-center gap-1.5">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        {isCorrect ? "Correct!" : `Correct answer: ${q.correctAnswer}`}
                      </p>
                      <p className="text-ink-secondary leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {submitted && (
            <p role="status" className="rounded-2xl border border-sky-border bg-sky-soft p-4 text-sm font-semibold text-ink">
              Your score: {Object.values(results).filter(Boolean).length} of {questions.length} (
              {Math.round((Object.values(results).filter(Boolean).length / questions.length) * 100)}%)
              {saving ? " · Saving..." : ""}
            </p>
          )}

          <LoadError message={submitError} />

          {!submitted && (
            <div className="flex justify-end">
              <Button
                variant="mint"
                disabled={saving || questions.some((q) => !(selectedAnswers[q.id] || "").trim())}
                onClick={() => void handleSubmitAnswers()}
              >
                {saving ? "Checking..." : "Submit Answers"}
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Past Practice Records */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-ink">Practice History</h3>
        <LoadError message={loadError} />
        {loadingHistory ? (
          <Card className="p-6 text-sm text-ink-muted">Loading practice records...</Card>
        ) : records.length > 0 ? (
          <Card className="divide-y divide-line">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="p-4 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <SubjectTag subject={rec.subject} />
                  <p className="font-semibold text-ink">{rec.topic}</p>
                  <p className="text-xs text-ink-muted capitalize">
                    {rec.difficulty} · {rec.questionType.replace("-", " ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-ink tabular-nums">
                    {rec.correctCount === null ? "Not submitted" : `${rec.correctCount}/${rec.totalQuestions}`}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {new Date(rec.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </Card>
        ) : (
          <EmptyState
            title="No practice sessions yet"
            description="Generate your first set above to start building accuracy and tracking past sessions here."
            accent="#DC9A18"
          />
        )}
      </section>
    </div>
  );
}
