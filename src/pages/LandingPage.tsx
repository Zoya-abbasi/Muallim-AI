import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  TrendingUp,
} from "lucide-react";
import {
  BrandLogo,
  HeroLearningScene,
  SubjectIllustration,
} from "../components/illustrations/PlatformIllustrations";
import { Button, Card } from "../components/ui/DesignSystem";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Smart Assessments",
    desc: "Short, grade-appropriate checks that uncover strengths and pinpoint exact topics to strengthen.",
    tint: "bg-sky-soft text-sky-brand",
  },
  {
    icon: CalendarCheck,
    title: "Personalized Study Plans",
    desc: "Structured weekly schedules built around your pace, goals, and upcoming school exams.",
    tint: "bg-mint-soft text-mint-deep",
  },
  {
    icon: BookOpen,
    title: "Guided Practice",
    desc: "Targeted exercises by difficulty and question type with instant feedback and clear explanations.",
    tint: "bg-sun-soft text-sun-deep",
  },
  {
    icon: MessageCircle,
    title: "Patient AI Tutor",
    desc: "Ask questions anytime and get step-by-step explanations tailored to your grade and subject.",
    tint: "bg-lavender-soft text-lavender-deep",
  },
];

const STEPS = [
  {
    step: "1",
    title: "Assess where you stand",
    body: "Choose English, Mathematics, or Computer Science and take a quick topic check.",
    bg: "bg-sky-soft text-sky-brand",
  },
  {
    step: "2",
    title: "Follow your learning plan",
    body: "Get a clear weekly roadmap with daily focus areas, practice sets, and revision tips.",
    bg: "bg-mint-soft text-mint-deep",
  },
  {
    step: "3",
    title: "Practice and ask freely",
    body: "Work through exercises, review explanations, and chat with your tutor whenever stuck.",
    bg: "bg-lavender-soft text-lavender-deep",
  },
];

export function LandingPage() {
  const { profile } = useAuth();

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Top Navbar — clean 3-zone contract */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-line">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandLogo className="w-8 h-8" />
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Muallim <span className="text-sky-brand">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary">
            <a href="#subjects" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Subjects
            </a>
            <a href="#features" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            {!profile && (
              <Link to="/login" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
                Log In
              </Link>
            )}
          </nav>

          <div className="shrink-0">
            {profile ? (
              <Link to="/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <Link to="/signup">
                <Button size="sm">Sign Up</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold text-sky-brand tracking-wide">
                Personalized learning for school students
              </p>

              <h1
                className="font-display font-bold text-ink leading-[1.08] tracking-[-0.025em]"
                style={{ fontSize: "clamp(2.35rem, 4.5vw, 3.65rem)", textWrap: "balance" }}
              >
                Study smarter, build confidence, master every subject.
              </h1>

              <p className="text-base sm:text-[17px] text-ink-secondary max-w-[50ch] leading-relaxed">
                Muallim AI helps students assess their skills, follow personalized weekly study
                plans, practice at the right difficulty, and learn with a friendly tutor across
                English, Mathematics, and Computer Science.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to={profile ? "/dashboard" : "/signup"}>
                  <Button size="lg">
                    {profile ? "Go to Dashboard" : "Get Started Free"}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                {!profile && (
                  <Link to="/login">
                    <Button variant="secondary" size="lg">
                      Log In
                    </Button>
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-mint" />
                  Grades 6 to 12
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-mint" />
                  3 Core Subjects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-sky-brand" />
                  Step-by-step Feedback
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroLearningScene />
            </div>
          </div>
        </section>

        {/* Three Subjects */}
        <section id="subjects" className="bg-surface border-y border-line">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <div className="max-w-xl mb-10 space-y-2">
              <p className="text-xs font-semibold text-mint-deep">Three Core Subjects</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Built around the subjects that matter most.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SUBJECT_LIST.map((subjectId) => {
                const subject = SUBJECT_CONFIG[subjectId];
                return (
                  <Card
                    key={subject.id}
                    className="p-5 flex flex-col gap-4 hover:shadow-lift transition-shadow duration-200"
                  >
                    <SubjectIllustration subject={subject.id} />
                    <div className="space-y-1.5">
                      <h3 className="font-display text-xl font-bold text-ink">{subject.name}</h3>
                      <p className="text-sm text-ink-secondary leading-relaxed">
                        {subject.description}
                      </p>
                    </div>
                    <p className="text-xs text-ink-muted mt-auto pt-3 border-t border-line">
                      {subject.topics.slice(0, 3).join(" · ")}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-xl mb-10 space-y-2">
            <p className="text-xs font-semibold text-lavender-deep">Platform Features</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Everything you need in one calm study space.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, tint }) => (
              <Card key={title} className="p-5 space-y-3.5 hover:shadow-lift transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tint}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-ink">{title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-sky-soft/60 border-t border-sky-border/70">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-semibold text-sky-brand">How It Works</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                  Three simple steps to steady progress.
                </h2>
              </div>
              <Link to={profile ? "/dashboard" : "/signup"}>
                <Button>
                  {profile ? "Open Dashboard" : "Create Student Account"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((item) => (
                <Card key={item.step} className="p-6 space-y-3">
                  <span
                    className={`inline-flex w-9 h-9 rounded-xl items-center justify-center font-display font-bold text-base ${item.bg}`}
                  >
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{item.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-line">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-6 h-6" />
            <span className="font-display font-bold text-sm text-ink">Muallim <span className="text-sky-brand">AI</span></span>
            <span className="text-xs text-ink-muted">· English, Mathematics &amp; Computer Science</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-ink-muted">
            <Link to="/login" className="hover:text-ink transition-colors">Log In</Link>
            <Link to="/signup" className="hover:text-ink transition-colors">Sign Up</Link>
            <span>© 2026 Muallim AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
