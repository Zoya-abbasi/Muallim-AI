import { getSupabaseClient } from "./supabaseClient";

/** The server verifies this token and takes the student ID from it. */
export async function apiHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const session = (await getSupabaseClient()?.auth.getSession())?.data.session;
  if (session) headers.Authorization = `Bearer ${session.access_token}`;
  return headers;
}
