import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * supabase-js needs the bare project URL (https://<ref>.supabase.co) and adds
 * /auth/v1 or /rest/v1 itself. A pasted "/rest/v1/" suffix causes
 * "Invalid path specified in request URL", so keep only the origin.
 */
function projectUrl(value: string | undefined): string | undefined {
  try {
    const url = new URL((value || "").trim());
    return url.protocol.startsWith("http") ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

const supabaseUrl = projectUrl(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseAnonKey.length > 20
);

let clientInstance: SupabaseClient | null = null;

/**
 * Returns a lazy Supabase client when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 * are present. Returns null in preview mode without throwing runtime errors.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return clientInstance;
}
