import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, CheckCircle2, ClipboardCheck, Flame, TrendingUp } from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  ProgressBar,
  SubjectTag,
} from "../components/ui/DesignSystem";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { currentStreak } from "../data/activity";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import {
  fetchAssessments,
  fetchPracticeRecords,
  fetchQuizAttempts,
  fetchStudentProgress,
} from "../services/databaseService";
import type {
  AssessmentRecord,
  PracticeRecord,
  QuizAttemptRecord,
  StudentProgressRecord,
} from "../types/domain";

export function ProgressPage() {
  const { profile } = useAuth();
  const [progressRows, setProgressRows] = useState<StudentProgressRecord[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [practices, setPractices] = useState<PracticeRecord[]>([]);
  const [quizzes, setQuizzes] = useState<QuizAttemptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const [p, a, pr, q] = await Promise.all([
          fetchStudentProgress(profile.id),
          fetchAssessments(profile.id),
          fetchPracticeRecords(profile.id),
          fetchQuizAttempts(profile.id),
        ]);
        if (!active) return;
        setProgressRows(p);
        setAssessments(a);
        setPractices(pr);
        setQuizzes(q);
      } catch (err) {
        if (active) setLoadError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  const overall =
    progressRows.length > 0
      ? Math.round(progressRows.reduce((s, r) => s + r.averageScore, 0) / progressRows.length)
      : 0;
  const maxStreak = currentStreak([
    ...assessments.map((a) => a.createdAt),
    ...quizzes.map((q) => q.attemptedAt),
  ]);

  const avgQuizScore =
    quizzes.length > 0
      ? Math.round(quizzes.reduce((s, q) => s + q.scorePercent, 0) / quizzes.length)
      : null;

  const milestones = [
    {
      label: "First Assessment",
      earned: assessments.length >= 1,
      desc: "Complete 1 diagnostic assessment",
    },
    {
      label: "Practice Explorer",
      earned: quizzes.length >= 3,
      desc: "Finish 3 practice sessions",
    },
    {
      label: "7-Day Consistency",
      earned: maxStreak >= 7,
      desc: "Maintain a 7-day learning streak",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">My Progress</h2>
        <p className="text-sm text-ink-secondary">
          Track your real mastery, completed assessments, practice history, and earned milestones.
        </p>
      </div>

      <LoadError message={loadError} />

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1">
          <p className="text-xs text-ink-muted inline-flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-sky-brand" />
            Overall Mastery
          </p>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? "—" : `${overall}%`}
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-ink-muted inline-flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5 text-lavender" />
            Assessments
          </p>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? "—" : assessments.length}
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-ink-muted inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-mint" />
            Quiz Average
          </p>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? "—" : avgQuizScore !== null ? `${avgQuizScore}%` : "No data"}
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-ink-muted inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-sun" />
            Current Streak
          </p>
          <p className="font-display text-2xl font-bold text-ink tabular-nums">
            {loading ? "—" : `${maxStreak} days`}
          </p>
        </Card>
      </div>

      {/* Subject-wise Performance Visual Bar Chart */}
      <Card className="p-6 space-y-5">
        <h3 className="font-display text-lg font-bold text-ink">Subject-wise Performance</h3>
        <div className="space-y-4">
          {SUBJECT_LIST.map((subjectId) => {
            const cfg = SUBJECT_CONFIG[subjectId];
            const row = progressRows.find((r) => r.subject === subjectId);
            const pct = row?.averageScore ?? 0;
            return (
              <div key={subjectId} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <SubjectTag subject={subjectId} />
                  <span className="font-mono font-semibold text-ink tabular-nums">{pct}%</span>
                </div>
                <ProgressBar value={pct} colorClass={cfg.barClass} heightClass="h-3" />
              </div>
            );
          })}
        </div>
        {progressRows.length === 0 && !loading && (
          <p className="text-xs text-ink-muted pt-1">
            Progress updates automatically as real assessment and practice records are saved to your account.
          </p>
        )}
      </Card>

      {/* Assessment & Quiz History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-display text-lg font-bold text-ink">Assessment History</h3>
          {assessments.length > 0 ? (
            <Card className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted bg-surface-subtle/60">
                    <th className="py-3 px-4 font-semibold">Subject</th>
                    <th className="py-3 px-4 font-semibold">Topic</th>
                    <th className="py-3 px-4 font-semibold text-right">Score</th>
                    <th className="py-3 px-4 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {assessments.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 px-4"><SubjectTag subject={a.subject} /></td>
                      <td className="py-3 px-4 font-medium text-ink">{a.topic}</td>
                      <td className="py-3 px-4 font-mono text-right tabular-nums">
                        {Math.round(a.scorePercent)}%
                      </td>
                      <td className="py-3 px-4 text-xs text-ink-muted text-right whitespace-nowrap">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ) : (
            <EmptyState
              title="No assessments recorded"
              description="Once you complete assessments, your full history and scores will appear here."
              action={
                <Link to="/assessments">
                  <Button size="sm">Start Assessment</Button>
                </Link>
              }
            />
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-ink">Milestones</h3>
          <Card className="divide-y divide-line">
            {milestones.map((m) => (
              <div key={m.label} className="p-4 flex items-center gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    m.earned
                      ? "bg-sun-soft text-sun-deep"
                      : "bg-surface-subtle text-ink-muted"
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink">{m.label}</p>
                  <p className="text-xs text-ink-muted">{m.desc}</p>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    m.earned ? "text-mint-deep" : "text-ink-muted"
                  }`}
                >
                  {m.earned ? "Earned" : "Locked"}
                </span>
              </div>
            ))}
          </Card>

          <h3 className="font-display text-lg font-bold text-ink pt-2">Activity Log</h3>
          {practices.length > 0 ? (
            <Card className="divide-y divide-line">
              {practices.slice(0, 5).map((pr) => (
                <div key={pr.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <SubjectTag subject={pr.subject} />
                    <p className="text-ink font-medium truncate">{pr.topic}</p>
                  </div>
                  <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
                    {pr.correctCount === null ? "Not submitted" : `${pr.correctCount}/${pr.totalQuestions}`}
                  </span>
                </div>
              ))}
            </Card>
          ) : (
            <Card className="p-5 text-xs text-ink-muted">
              No practice activity logged yet.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
