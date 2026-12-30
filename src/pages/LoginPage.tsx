import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BrandLogo, HeroLearningScene } from "../components/illustrations/PlatformIllustrations";
import { Button } from "../components/ui/DesignSystem";
import { useAuth } from "../context/AuthContext";
import { isSupabaseAuthReady } from "../services/authService";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, startPreview } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const supabaseReady = isSupabaseAuthReady();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Please enter your password (at least 6 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(email.trim(), password);
      if (result.error) {
        setError(result.error);
      } else if (result.profile) {
        navigate("/dashboard", { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handlePreviewClick() {
    startPreview();
    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-12">
      {/* Left Friendly Showcase */}
      <aside className="hidden lg:flex lg:col-span-6 bg-sky-soft/70 border-r border-sky-border/70 p-12 flex-col justify-between">
        <Link to="/" className="flex items-center gap-2.5 w-fit">
          <BrandLogo className="w-8 h-8" />
          <span className="font-display text-lg font-bold text-ink">Muallim <span className="text-sky-brand">AI</span></span>
        </Link>

        <div className="max-w-lg mx-auto space-y-6 my-auto">
          <HeroLearningScene />
          <div className="text-center space-y-2">
            <h2 className="font-display text-2xl font-bold text-ink">
              Welcome back to your study space
            </h2>
            <p className="text-sm text-ink-secondary">
              Pick up your assessments, weekly plans, practice sets, and tutor conversations.
            </p>
          </div>
        </div>

        <p className="text-xs text-ink-muted">English · Mathematics · Computer Science</p>
      </aside>

      {/* Right Login Form */}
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

        <div className="w-full max-w-[420px] mx-auto py-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold text-ink">Student Login</h1>
            <p className="text-sm text-ink-secondary">
              New to Muallim AI?{" "}
              <Link to="/signup" className="font-semibold text-sky-brand hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-ink">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@school.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-semibold text-ink">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-line-strong rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-sky-brand/30 focus:border-sky-brand"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-coral bg-coral-soft border border-coral-border rounded-xl px-3.5 py-2.5 leading-relaxed">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Logging in..." : "Log In"}
            </Button>
          </form>

          {!supabaseReady && (
            <div className="bg-sun-soft border border-sun-border rounded-2xl p-4 space-y-3">
              <p className="text-xs text-sun-deep leading-relaxed">
                <strong>Supabase setup needed:</strong> Add <code className="font-mono">VITE_SUPABASE_URL</code> and{" "}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to connect live authentication. You can still inspect every page using a local session preview.
              </p>
              <Button variant="secondary" size="sm" className="w-full" onClick={handlePreviewClick}>
                Explore UI (Local Session)
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>

        <p className="text-xs text-ink-muted text-center">
          Secure sign-in powered by Supabase Authentication.
        </p>
      </main>
    </div>
  );
}
