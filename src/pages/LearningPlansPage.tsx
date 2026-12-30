import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CalendarDays, CheckCircle2, Target } from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  SubjectTag,
} from "../components/ui/DesignSystem";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import { fetchAssessments, fetchLearningPlans } from "../services/databaseService";
import { invokeLearningPlanWorkflow } from "../services/workflowService";
import type { LearningPlanRecord, Subject } from "../types/domain";

export function LearningPlansPage() {
  const { profile } = useAuth();
  const [plans, setPlans] = useState<LearningPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [subject, setSubject] = useState<Subject>("mathematics");
  const [topic, setTopic] = useState(SUBJECT_CONFIG.mathematics.topics[0]);
  const [duration, setDuration] = useState("2 weeks");
  const [goals, setGoals] = useState("");
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const rows = await fetchLearningPlans(profile.id);
        if (active) setPlans(rows);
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

  async function handleGenerate(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setErrorMsg(null);
    setNotConfigured(false);
    setGenerating(true);
    try {
      const latest = (await fetchAssessments(profile.id)).find((a) => a.subject === subject);
      const response = await invokeLearningPlanWorkflow({
        strongTopics: latest?.strengths,
        weakTopics: latest?.weaknesses,
        scorePercentage: latest?.scorePercent,
        userId: profile.id,
        subject,
        grade: profile.grade,
        topic,
        duration,
        goals,
      });
      if (response.error) {
        setErrorMsg(response.error);
        setNotConfigured(Boolean(response.notConfigured));
        return;
      }
      const refreshed = await fetchLearningPlans(profile.id);
      setPlans(refreshed);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">Learning Plans</h2>
        <p className="text-sm text-ink-secondary">
          Personalized weekly schedules built around your subject, goal and latest assessment.
        </p>
      </div>

      {/* Generator Form */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleGenerate} className="space-y-5">
          <h3 className="font-display text-lg font-bold text-ink">Request a New Study Plan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              Focus Topic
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
              Duration
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
              >
                <option value="1 week">1 week</option>
                <option value="2 weeks">2 weeks</option>
                <option value="4 weeks">4 weeks</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs font-semibold text-ink">
            Personal goal (optional)
            <input
              type="text"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder="e.g. Prepare for my chapter test next Friday"
              className="w-full px-3.5 py-2.5 text-sm font-normal bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
            />
          </label>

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
                    ? "n8n Learning Plan Generator workflow not connected"
                    : "Could not generate learning plan"}
                </p>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          <Button type="submit" variant="mint" disabled={generating}>
            {generating ? "Generating Plan..." : "Generate Learning Plan"}
          </Button>
        </form>
      </Card>

      {/* Plans List */}
      <section className="space-y-5">
        <h3 className="font-display text-lg font-bold text-ink">Your Learning Plans</h3>
        <LoadError message={loadError} />
        {loading ? (
          <Card className="p-6 text-sm text-ink-muted">Loading learning plans...</Card>
        ) : plans.length > 0 ? (
          <div className="space-y-6">
            {plans.map((plan) => (
              <Card key={plan.id} className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
                  <div className="space-y-1">
                    <SubjectTag subject={plan.subject} />
                    <h4 className="font-display text-2xl font-bold text-ink">{plan.title}</h4>
                    <p className="text-xs text-ink-muted inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {plan.durationLabel}
                    </p>
                  </div>
                </div>

                {plan.objectives.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-ink uppercase tracking-wide inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-sky-brand" />
                      Learning Objectives
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-ink-secondary">
                      {plan.objectives.map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-mint shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {plan.schedule.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-ink uppercase tracking-wide">
                      Daily Study Timeline
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {plan.schedule.map((day) => (
                        <div
                          key={day.day}
                          className="rounded-xl border border-line bg-surface-subtle/50 p-4 space-y-2"
                        >
                          <span className="font-display font-bold text-sm text-ink">{day.day}</span>
                          <p className="text-xs font-semibold text-sky-brand">{day.focus}</p>
                          <ul className="text-xs text-ink-secondary space-y-1 list-disc pl-4">
                            {day.tasks.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {[
                  { title: "Recommended Exercises", items: plan.recommendedExercises },
                  { title: "Weekly Targets", items: plan.weeklyTargets },
                ].map(
                  (section) =>
                    section.items.length > 0 && (
                      <div key={section.title} className="space-y-2">
                        <p className="text-xs font-bold text-ink uppercase tracking-wide">{section.title}</p>
                        <ul className="list-disc pl-5 text-sm text-ink-secondary space-y-1">
                          {section.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )
                )}

                {plan.revisionStrategy && (
                  <div className="rounded-xl bg-sky-soft/60 border border-sky-border p-4 text-sm text-ink-secondary">
                    <strong className="text-ink font-semibold mr-1.5">Revision Strategy:</strong>
                    {plan.revisionStrategy}
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No learning plans saved yet"
            description="Generate your first personalized study roadmap above once your n8n Learning Plan Generator workflow is connected."
            accent="#159A74"
          />
        )}
      </section>
    </div>
  );
}
