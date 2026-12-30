import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  enterLocalPreview,
  fetchCurrentProfile,
  loginStudent,
  logoutStudent,
  registerStudent,
  updateStudentProfile,
  type AuthResponse,
} from "../services/authService";
import { getSupabaseClient } from "../services/supabaseClient";
import type { StudentProfile } from "../types/domain";

interface AuthContextValue {
  profile: StudentProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  signup: (params: {
    fullName: string;
    email: string;
    password: string;
    grade: string;
  }) => Promise<AuthResponse>;
  updateProfile: (updates: {
    fullName: string;
    grade: string;
    dailyGoal: number;
  }) => Promise<{ error: string | null }>;
  startPreview: (params?: { fullName?: string; grade?: string }) => StudentProfile;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const current = await fetchCurrentProfile();
        if (mounted) setProfile(current);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void init();
    // Sign the UI out when the session expires or is ended in another tab
    const listener = getSupabaseClient()?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && mounted) setProfile(null);
    });
    return () => {
      listener?.data.subscription.unsubscribe();
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginStudent(email, password);
    if (result.profile) {
      setProfile(result.profile);
    }
    return result;
  }, []);

  const signup = useCallback(
    async (params: { fullName: string; email: string; password: string; grade: string }) => {
      const result = await registerStudent(params);
      if (result.profile) {
        setProfile(result.profile);
      }
      return result;
    },
    []
  );

  const updateProfile = useCallback(
    async (updates: { fullName: string; grade: string; dailyGoal: number }) => {
      if (!profile) return { error: "Not authenticated." };
      const res = await updateStudentProfile(profile.id, updates, profile.isPreviewSession);
      if (res.profile) {
        setProfile(res.profile);
      }
      return { error: res.error };
    },
    [profile]
  );

  const startPreview = useCallback((params?: { fullName?: string; grade?: string }) => {
    const preview = enterLocalPreview(params);
    setProfile(preview);
    return preview;
  }, []);

  const logout = useCallback(async () => {
    await logoutStudent();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ profile, loading, login, signup, updateProfile, startPreview, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
