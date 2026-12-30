import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Flame,
  MessageCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  ProgressBar,
  SubjectTag,
} from "../components/ui/DesignSystem";
import { SubjectIllustration } from "../components/illustrations/PlatformIllustrations";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { countToday, currentStreak } from "../data/activity";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import {
  fetchAssessments,
  fetchLearningPlans,
  fetchQuizAttempts,
  fetchStudentProgress,
} from "../services/databaseService";
import type {
  AssessmentRecord,
  LearningPlanRecord,
  StudentProgressRecord,
} from "../types/domain";

export function DashboardPage() {
  const { profile } = useAuth();
  const [progressRows, setProgressRows] = useState<StudentProgressRecord[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [plans, setPlans] = useState<LearningPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activityDates, setActivityDates] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const [p, a, l, q] = await Promise.all([
          fetchStudentProgress(profile.id),
          fetchAssessments(profile.id),
          fetchLearningPlans(profile.id),
          fetchQuizAttempts(profile.id),
        ]);
        if (!active) return;
        setProgressRows(p);
        setAssessments(a);
        setPlans(l);
        setActivityDates([...a.map((x) => x.createdAt), ...q.map((x) => x.attemptedAt)]);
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

  const firstName = profile?.fullName.split(" ")[0] || "Student";
  const dailyGoal = profile?.dailyGoal || 3;

  const doneToday = countToday(activityDates);
  const dailyPct = Math.min(100, Math.round((doneToday / dailyGoal) * 100));
  const bestStreak = currentStreak(activityDates);
  const overallProgress =
    progressRows.length > 0
      ? Math.round(progressRows.reduce((sum, r) => sum + r.averageScore, 0) / progressRows.length)
      : 0;

  const activePlan = plans[0] || null;
  const recentAssessments = assessments.slice(0, 3);

  return (
    <div className="space-y-8">
      <LoadError message={loadError} />

      {/* Welcome Banner */}
      <section className="bg-gradient-to-r from-sky-soft via-surface to-lavender-soft rounded-3xl border border-sky-border/80 p-6 sm:p-8 shadow-card">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <p className="text-xs font-semibold text-sky-brand">
              {profile?.grade} · Welcome back
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight">
              Hi {firstName}, ready for today&apos;s session?
            </h2>
            <p className="text-sm text-ink-secondary max-w-[54ch]">
              {assessments.length === 0
                ? "Start with a quick assessment in English, Mathematics, or Computer Science so Muallim AI can spot your strengths and tailor your next steps."
                : "Keep building momentum with your personalized plan, focused practice sets, and quick check-ins with your tutor."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/assessments">
                <Button>
                  Take an Assessment
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/ai-tutor">
                <Button variant="secondary">Ask AI Tutor</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="bg-surface/90 rounded-2xl border border-line p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-sun-soft text-sun-deep flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">Daily Goal</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums">
                  {doneToday}/{dailyGoal} done
                </p>
              </div>
            </div>

            <div className="bg-surface/90 rounded-2xl border border-line p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-mint-soft text-mint-deep flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">Streak</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums">
                  {bestStreak} {bestStreak === 1 ? "day" : "days"}
                </p>
              </div>
            </div>

            <div className="bg-surface/90 rounded-2xl border border-line p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-lavender-soft text-lavender-deep flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">Overall</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums">
                  {overallProgress}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="space-y-3">
        <h3 className="font-display text-lg font-bold text-ink">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: "/assessments",
              label: "Assessment",
              sub: "Check your mastery",
              icon: ClipboardCheck,
              tint: "bg-sky-soft text-sky-brand border-sky-border",
            },
            {
              to: "/practice",
              label: "Practice",
              sub: "Solve exercises",
              icon: BookOpen,
              tint: "bg-mint-soft text-mint-deep border-mint-border",
            },
            {
              to: "/learning-plans",
              label: "Learning Plans",
              sub: "View study roadmap",
              icon: CalendarDays,
              tint: "bg-sun-soft text-sun-deep border-sun-border",
            },
            {
              to: "/ai-tutor",
              label: "AI Tutor",
              sub: "Ask any question",
              icon: MessageCircle,
              tint: "bg-lavender-soft text-lavender-deep border-lavender-border",
            },
          ].map(({ to, label, sub, icon: Icon, tint }) => (
            <Link
              key={to}
              to={to}
              className="group bg-surface rounded-2xl border border-line p-4 sm:p-5 shadow-card hover:shadow-lift hover:-translate-y-0.5 transition-all flex items-center gap-3.5"
            >
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${tint}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-ink group-hover:text-sky-brand transition-colors">
                  {label}
                </p>
                <p className="text-xs text-ink-muted truncate">{sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Subject Progress */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-ink">Subject Progress</h3>
          <Link to="/progress" className="text-xs font-semibold text-sky-brand hover:underline">
            View full progress
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SUBJECT_LIST.map((subjectId) => {
            const cfg = SUBJECT_CONFIG[subjectId];
            const row = progressRows.find((r) => r.subject === subjectId);
            const mastery = row?.averageScore ?? 0;

            return (
              <Card key={subjectId} className="p-5 flex flex-col gap-4">
                <SubjectIllustration subject={subjectId} />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-base text-ink">{cfg.name}</h4>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {loading ? "—" : `${mastery}%`}
                    </span>
                  </div>
                  <ProgressBar
                    value={mastery}
                    colorClass={cfg.barClass}
                    label={`${cfg.name} progress`}
                  />
                  <p className="text-xs text-ink-muted">
                    {row?.improvementNotes || "No activity yet"}
                  </p>
                </div>
                <Link
                  to={`/practice?subject=${subjectId}`}
                  className={`mt-auto inline-flex items-center gap-1 text-xs font-semibold ${cfg.textClass} hover:underline`}
                >
                  Practice {cfg.shortName}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Continue Learning & Recent Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-ink">Continue Learning</h3>
            <Link to="/learning-plans" className="text-xs font-semibold text-sky-brand hover:underline">
              All plans
            </Link>
          </div>

          {activePlan ? (
            <Card className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <SubjectTag subject={activePlan.subject} />
                  <h4 className="font-display text-xl font-bold text-ink">{activePlan.title}</h4>
                  <p className="text-xs text-ink-muted">{activePlan.durationLabel}</p>
                </div>
              </div>
              {activePlan.objectives[0] && (
                <p className="text-sm text-ink-secondary">{activePlan.objectives[0]}</p>
              )}
              <Link to="/learning-plans">
                <Button size="sm">Open Learning Plan</Button>
              </Link>
            </Card>
          ) : (
            <EmptyState
              title="No active learning plan yet"
              description="Generate a personalized study roadmap based on your grade, subject, and weekly goals."
              accent="#159A74"
              action={
                <Link to="/learning-plans">
                  <Button variant="mint" size="sm">
                    Create Learning Plan
                  </Button>
                </Link>
              }
            />
          )}

          {/* Daily Goal Progress Bar */}
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Today&apos;s Study Goal</span>
              <span className="text-xs font-mono text-ink-muted tabular-nums">
                {dailyPct}% complete
              </span>
            </div>
            <ProgressBar value={dailyPct} colorClass="bg-sun" label="Daily learning goal" />
            <p className="text-xs text-ink-muted">
              {doneToday >= dailyGoal
                ? "Daily goal achieved! Great focus today."
                : `${dailyGoal - doneToday} more quiz or assessment to reach your goal of ${dailyGoal}.`}
            </p>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-ink">Recent Assessments</h3>
            <Link to="/assessments" className="text-xs font-semibold text-sky-brand hover:underline">
              New check
            </Link>
          </div>

          {recentAssessments.length > 0 ? (
            <Card className="divide-y divide-line">
              {recentAssessments.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-0.5">
                    <SubjectTag subject={item.subject} />
                    <p className="text-sm font-semibold text-ink truncate">{item.topic}</p>
                    <p className="text-xs text-ink-muted">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-lg font-bold text-ink tabular-nums">
                      {Math.round(item.scorePercent)}%
                    </p>
                    <p className="text-[11px] text-ink-muted tabular-nums">
                      {item.correctCount}/{item.totalQuestions}
                    </p>
                  </div>
                </div>
              ))}
            </Card>
          ) : (
            <EmptyState
              title="No assessment results yet"
              description="Complete a short diagnostic check to track your scores and uncover recommended activities."
              accent="#745CE0"
              action={
                <Link to="/assessments">
                  <Button variant="lavender" size="sm">
                    Start First Assessment
                  </Button>
                </Link>
              }
            />
          )}
        </div>
      </div>

      {/* Recommended Next Activities */}
      <section className="space-y-3">
        <h3 className="font-display text-lg font-bold text-ink">Recommended Next Steps</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: "Take a topic baseline",
              desc: "Start with a quick diagnostic in a subject you want to improve.",
              to: "/assessments",
              cta: "Go to Assessments",
            },
            {
              title: "Try targeted practice",
              desc: "Pick a difficulty level and build confidence through guided feedback.",
              to: "/practice",
              cta: "Open Practice",
            },
            {
              title: "Clarify tricky concepts",
              desc: "Ask your AI Tutor for a calm, step-by-step walkthrough anytime.",
              to: "/ai-tutor",
              cta: "Open AI Tutor",
            },
          ].map((rec) => (
            <Card key={rec.title} className="p-5 flex flex-col gap-2">
              <h4 className="font-display font-bold text-sm text-ink">{rec.title}</h4>
              <p className="text-xs text-ink-secondary leading-relaxed">{rec.desc}</p>
              <Link
                to={rec.to}
                className="mt-auto pt-2 text-xs font-semibold text-sky-brand hover:underline inline-flex items-center gap-1"
              >
                {rec.cta}
                <ArrowRight className="w-3 h-3" />
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
