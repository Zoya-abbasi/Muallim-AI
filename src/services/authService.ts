import { getSupabaseClient, isSupabaseConfigured } from "./supabaseClient";
import type { StudentProfile } from "../types/domain";

export interface AuthResponse {
  profile: StudentProfile | null;
  error: string | null;
  notice?: string;
}

const PREVIEW_STORAGE_KEY = "muallim_local_preview_profile";

export function isSupabaseAuthReady(): boolean {
  return isSupabaseConfigured;
}

export async function fetchCurrentProfile(): Promise<StudentProfile | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    const meta = (data.user.user_metadata || {}) as {
      full_name?: string;
      grade?: string;
      daily_goal?: number;
    };
    let { data: row, error: readError } = await supabase
      .from("profiles")
      .select("id, full_name, grade, created_at")
      .eq("id", data.user.id)
      .maybeSingle();

    // Accounts created before the signup trigger have no profile row, and every
    // other table references it, so create it here.
    if (!row && !readError) {
      const created = await supabase
        .from("profiles")
        .insert({ id: data.user.id, full_name: meta.full_name ?? null, grade: meta.grade ?? "Grade 10" })
        .select("id, full_name, grade, created_at")
        .maybeSingle();
      row = created.data;
      readError = created.error;
    }
    if (readError) console.error("Profile load failed:", readError.message);

    return {
      id: data.user.id,
      fullName: row?.full_name || meta.full_name || data.user.email?.split("@")[0] || "Student",
      email: data.user.email || "",
      grade: row?.grade || meta.grade || "Grade 10",
      dailyGoal: Number(meta.daily_goal) || 3,
      createdAt: row?.created_at || data.user.created_at,
      isPreviewSession: false,
    };
  }

  try {
    const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudentProfile;
  } catch {
    return null;
  }
}

export async function loginStudent(email: string, password: string): Promise<AuthResponse> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      profile: null,
      error:
        "Supabase is not configured in this environment yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect real student login.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return {
      profile: null,
      error: error?.message || "Invalid email or password. Please try again.",
    };
  }

  const profile = await fetchCurrentProfile();
  return { profile, error: null };
}

export async function registerStudent(params: {
  fullName: string;
  email: string;
  password: string;
  grade: string;
}): Promise<AuthResponse> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      profile: null,
      error:
        "Supabase is not configured in this environment yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable real account registration.",
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        full_name: params.fullName.trim(),
        grade: params.grade,
      },
    },
  });

  if (error) {
    return { profile: null, error: error.message };
  }

  // The on_auth_user_created trigger creates the profiles row.
  if (!data.session) {
    return {
      profile: null,
      error: null,
      notice: "Your account has been created! Please check your email to confirm before logging in.",
    };
  }

  const profile = await fetchCurrentProfile();
  return { profile, error: null };
}

export async function updateStudentProfile(
  userId: string,
  updates: { fullName: string; grade: string; dailyGoal: number },
  isPreviewSession?: boolean
): Promise<{ profile: StudentProfile | null; error: string | null }> {
  if (isPreviewSession) {
    try {
      const existingRaw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (!existingRaw) return { profile: null, error: "Preview session not found." };
      const existing = JSON.parse(existingRaw) as StudentProfile;
      const updated: StudentProfile = {
        ...existing,
        fullName: updates.fullName.trim(),
        grade: updates.grade,
        dailyGoal: updates.dailyGoal,
      };
      window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(updated));
      return { profile: updated, error: null };
    } catch {
      return { profile: null, error: "Unable to save profile locally." };
    }
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { profile: null, error: "Supabase is not configured." };
  }

  let { error }: { error: { message: string } | null } = await supabase
    .from("profiles")
    .update({ full_name: updates.fullName.trim(), grade: updates.grade })
    .eq("id", userId);

  if (!error) {
    ({ error } = await supabase.auth.updateUser({
      data: { full_name: updates.fullName.trim(), grade: updates.grade, daily_goal: updates.dailyGoal },
    }));
  }

  if (error) {
    return { profile: null, error: error.message };
  }

  const profile = await fetchCurrentProfile();
  return { profile, error: null };
}

export function enterLocalPreview(params?: { fullName?: string; grade?: string }): StudentProfile {
  const profile: StudentProfile = {
    id: `local-preview-${Date.now()}`,
    fullName: params?.fullName?.trim() || "Student Preview",
    email: "preview@local.muallim.app",
    grade: params?.grade || "Grade 10",
    dailyGoal: 3,
    isPreviewSession: true,
    createdAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
  return profile;
}

export async function logoutStudent(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  try {
    window.localStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
