import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  UserCircle,
  X,
} from "lucide-react";
import { BrandLogo } from "../illustrations/PlatformIllustrations";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/assessments", label: "Assessments", icon: ClipboardCheck },
  { to: "/learning-plans", label: "Learning Plans", icon: CalendarDays },
  { to: "/practice", label: "Practice", icon: BookOpen },
  { to: "/ai-tutor", label: "AI Tutor", icon: MessageCircle },
  { to: "/progress", label: "My Progress", icon: BarChart3 },
  { to: "/profile", label: "Profile & Settings", icon: UserCircle },
];

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Student Dashboard",
  "/assessments": "Assessments",
  "/learning-plans": "Learning Plans",
  "/practice": "Practice",
  "/ai-tutor": "AI Tutor",
  "/progress": "My Progress",
  "/profile": "Profile & Settings",
};

export function StudentLayout() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = ROUTE_TITLES[location.pathname] || "Student Workspace";
  const initials = (profile?.fullName || "S")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 bg-surface border-r border-line sticky top-0 h-screen justify-between">
        <div>
          <div className="h-16 px-6 flex items-center border-b border-line">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <BrandLogo className="w-8 h-8" />
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                Muallim <span className="text-sky-brand">AI</span>
              </span>
            </Link>
          </div>

          <nav className="p-3.5 space-y-1" aria-label="Student Navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-sky-soft text-sky-brand"
                      : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-line space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-lavender-soft text-lavender-deep font-display font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink truncate">
                {profile?.fullName}
              </p>
              <p className="text-xs text-ink-muted truncate">
                {profile?.grade}
                {profile?.isPreviewSession ? " · Local" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-ink-secondary hover:bg-coral-soft hover:text-coral transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-surface border-b border-line px-4 flex items-center justify-between gap-3">
        <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
          <BrandLogo className="w-7 h-7" />
          <span className="font-display text-base font-bold text-ink">Muallim <span className="text-sky-brand">AI</span></span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg text-ink hover:bg-surface-subtle cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 z-20 bg-surface border-b border-line shadow-lift p-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? "bg-sky-soft text-sky-brand" : "text-ink-secondary"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-coral hover:bg-coral-soft cursor-pointer mt-2 border-t border-line pt-3"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log Out</span>
          </button>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="hidden lg:flex h-16 px-8 bg-surface border-b border-line items-center justify-between shrink-0">
          <h1 className="font-display text-lg font-bold text-ink">{pageTitle}</h1>
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            {profile?.isPreviewSession && (
              <span className="text-sun-deep font-semibold">
                Local preview session — connect Supabase for saved data
              </span>
            )}
            <Link
              to="/profile"
              className="flex items-center gap-2 font-medium text-ink hover:text-sky-brand transition-colors"
            >
              <span>{profile?.grade}</span>
              <span className="w-7 h-7 rounded-full bg-sky-soft text-sky-brand font-display font-bold text-[11px] flex items-center justify-center">
                {initials}
              </span>
            </Link>
          </div>
        </div>

        <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
