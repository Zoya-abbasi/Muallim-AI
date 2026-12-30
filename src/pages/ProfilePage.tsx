import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, LogOut, UserCircle } from "lucide-react";
import { Button, Card } from "../components/ui/DesignSystem";
import { GRADE_LEVELS } from "../data/subjects";
import { useAuth } from "../context/AuthContext";

export function ProfilePage() {
  const { profile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.fullName || "");
  const [grade, setGrade] = useState(profile?.grade || "Grade 10");
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoal || 3);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSavedNotice(null);
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter a valid name.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await updateProfile({
        fullName: fullName.trim(),
        grade,
        dailyGoal: Math.max(1, Math.min(20, Number(dailyGoal) || 3)),
      });
      if (error) {
        setErrorMsg(error);
      } else {
        setSavedNotice("Your profile preferences have been saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Profile &amp; Settings
        </h2>
        <p className="text-sm text-ink-secondary">
          Manage your student details, grade level, and daily study goal.
        </p>
      </div>

      {/* Account Summary */}
      <Card className="p-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-sky-soft text-sky-brand flex items-center justify-center shrink-0">
          <UserCircle className="w-8 h-8" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-bold text-ink truncate">
            {profile?.fullName}
          </h3>
          <p className="text-sm text-ink-secondary truncate">{profile?.email}</p>
          <p className="text-xs text-ink-muted mt-0.5">
            {profile?.grade}
            {profile?.isPreviewSession
              ? " · Local preview session (not saved to Supabase)"
              : " · Connected Supabase account"}
          </p>
        </div>
      </Card>

      {/* Edit Profile Form */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          <h3 className="font-display text-lg font-bold text-ink">Student Information</h3>

          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-semibold text-ink">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="block text-xs font-semibold text-ink">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full px-3.5 py-2.5 text-sm bg-surface-subtle border border-line rounded-xl text-ink-muted cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-xs font-semibold text-ink">
              Grade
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
              Daily Goal (activities)
              <input
                type="number"
                min={1}
                max={20}
                step={1}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-normal tabular-nums bg-surface border border-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-brand/30"
              />
            </label>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-coral bg-coral-soft border border-coral-border rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          {savedNotice && (
            <p className="text-xs font-medium text-mint-deep bg-mint-soft border border-mint-border rounded-xl px-3.5 py-2.5 inline-flex items-center gap-2 w-full">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {savedNotice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => void handleLogout()}
              className="text-coral hover:bg-coral-soft border-coral-border"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
