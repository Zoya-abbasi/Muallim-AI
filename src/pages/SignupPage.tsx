import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BrandLogo, HeroLearningScene } from "../components/illustrations/PlatformIllustrations";
import { Button } from "../components/ui/DesignSystem";
import { GRADE_LEVELS } from "../data/subjects";
import { useAuth } from "../context/AuthContext";
import { isSupabaseAuthReady } from "../services/authService";

export function SignupPage() {
  const navigate = useNavigate();
  const { signup, startPreview } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState("Grade 10");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const supabaseReady = isSupabaseAuthReady();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signup({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        grade,
      });

      if (result.error) {
        setError(result.error);
      } else if (result.notice) {
        setNotice(result.notice);
      } else if (result.profile) {
        navigate("/dashboard", { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handlePreviewClick() {
    startPreview({ fullName: fullName.trim() || "Student Preview", grade });
    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-12">
      {/* Left Showcase */}
      <aside className="hidden lg:flex lg:col-span-6 bg-mint-soft/70 border-r border-mint-border/70 p-12 flex-col justify-between">
        <Link to="/" className="flex items-center gap-2.5 w-fit">
          <BrandLogo className="w-8 h-8" />
          <span className="font-display text-lg font-bold text-ink">Muallim <span className="text-sky-brand">AI</span></span>
        </Link>

        <div className="max-w-lg mx-auto space-y-6 my-auto">
          <HeroLearningScene />
          <div className="text-center space-y-2">
            <h2 className="font-display text-2xl font-bold text-ink">
              Start your personalized study journey
            </h2>
            <p className="text-sm text-ink-secondary">
              Get assessments, learning plans, and guided practice matched to your grade level.
            </p>
          </div>
        </div>

        <p className="text-xs text-ink-muted">English · Mathematics · Computer Science</p>
      </aside>

      {/* Right Signup Form */}
      <main className="lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 py-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <BrandLogo className="w-7 h-7" />
            <span className="font-display text-base font-bold text-ink">Muallim <span className="text-sky-brand">AI</span></span>
          </Link>
          <Link to="/" className="text-xs font-medium text-ink-secondary hover:text-ink ml-auto">
            Back to Home
          </Link>
        </div>

        <div className="w-full max-w-[420px] mx-auto py-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold text-ink">Create Student Account</h1>
            <p className="text-sm text-ink-secondary">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-sky-brand hover:underline">
                Log in here
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-semibold text-ink">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-semibold text-ink">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@school.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="block text-xs font-semibold text-ink">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-grade" className="block text-xs font-semibold text-ink">
                  Grade
                </label>
                <select
                  id="signup-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
                >
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-coral bg-coral-soft border border-coral-border rounded-xl px-3.5 py-2.5 leading-relaxed">
                {error}
              </p>
            )}

            {notice && (
              <p className="text-xs font-medium text-mint-deep bg-mint-soft border border-mint-border rounded-xl px-3.5 py-2.5 leading-relaxed">
                {notice}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          {!supabaseReady && (
            <div className="bg-sun-soft border border-sun-border rounded-2xl p-4 space-y-3">
              <p className="text-xs text-sun-deep leading-relaxed">
                <strong>Supabase setup needed:</strong> Add <code className="font-mono">VITE_SUPABASE_URL</code> and{" "}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable real account registration.
              </p>
              <Button variant="secondary" size="sm" className="w-full" onClick={handlePreviewClick}>
                Explore UI (Local Session)
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>

        <p className="text-xs text-ink-muted text-center">
          Your progress and plans stay private to your student account.
        </p>
      </main>
    </div>
  );
}
