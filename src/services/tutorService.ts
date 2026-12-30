import { apiHeaders } from "./apiClient";
import type { TutorSubject } from "../types/domain";

export interface TutorMessageRequest {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  subject: TutorSubject;
}

export async function sendTutorQuestion(
  payload: TutorMessageRequest,
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch("/api/tutor", {
    method: "POST",
    headers: await apiHeaders(),
    body: JSON.stringify(payload),
    signal,
  });

  let data: { reply?: string; error?: string } = {};
  try {
    data = (await response.json()) as { reply?: string; error?: string };
  } catch {
    throw new Error("Could not read the response from the AI Tutor service.");
  }

  if (!response.ok || !data.reply) {
    throw new Error(
      data.error || "AI Tutor is temporarily unavailable. Please try again shortly."
    );
  }

  return data.reply;
}
