import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { StudentLayout } from "./components/layout/StudentLayout";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AssessmentsPage } from "./pages/AssessmentsPage";
import { LearningPlansPage } from "./pages/LearningPlansPage";
import { PracticePage } from "./pages/PracticePage";
import { AiTutorPage } from "./pages/AiTutorPage";
import { ProgressPage } from "./pages/ProgressPage";
import { ProfilePage } from "./pages/ProfilePage";

function RouteLoader() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center">
      <p className="text-sm font-medium text-ink-muted">Loading Muallim AI...</p>
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <RouteLoader />;
  if (!profile) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <RouteLoader />;
  if (profile) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />

      {/* Public Auth (redirect authenticated students to /dashboard) */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <SignupPage />
          </PublicOnlyRoute>
        }
      />

      {/* Protected Student Application */}
      <Route
        element={
          <ProtectedRoute>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assessments" element={<AssessmentsPage />} />
        <Route path="/learning-plans" element={<LearningPlansPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/ai-tutor" element={<AiTutorPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
