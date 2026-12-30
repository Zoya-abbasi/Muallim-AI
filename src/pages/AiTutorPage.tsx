import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Send, Trash2 } from "lucide-react";
import { Button, Card, FormattedTutorMessage } from "../components/ui/DesignSystem";
import { SUBJECT_CONFIG, SUBJECT_LIST } from "../data/subjects";
import { LoadError } from "../components/ui/LoadError";
import { useAuth } from "../context/AuthContext";
import { fetchTutorHistory, saveTutorExchange } from "../services/databaseService";
import { sendTutorQuestion } from "../services/tutorService";
import type { TutorConversationMessage, TutorSubject } from "../types/domain";

const QUICK_PROMPTS: Record<TutorSubject, string[]> = {
  general: [
    "Help me plan a 30-minute study block for today",
    "What is the best way to revise before a test?",
  ],
  english: [
    "Explain how to write a strong topic sentence",
    "Show the difference between active and passive voice",
  ],
  mathematics: [
    "Walk me through solving quadratic equations",
    "How do I calculate the probability of two events?",
  ],
  "computer-science": [
    "Explain recursion using a simple real-world example",
    "What is the difference between a list and a dictionary?",
  ],
};

export function AiTutorPage() {
  const { profile } = useAuth();
  const [subject, setSubject] = useState<TutorSubject>("general");
  const [messages, setMessages] = useState<TutorConversationMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoadingHistory(true);
      try {
        const rows = await fetchTutorHistory(profile.id);
        if (active) setMessages(rows);
      } catch (err) {
        if (active) setLoadError((err as Error).message);
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    void load();
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [profile]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  async function handleSend(textRaw: string) {
    const text = textRaw.trim();
    if (!text || sending || !profile) return;

    const userMsg: TutorConversationMessage = {
      id: `u-${Date.now()}`,
      subject,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const historyPayload = messages
        .filter((m) => !m.isError)
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const reply = await sendTutorQuestion(
        { message: text, history: historyPayload, subject },
        controller.signal
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          subject,
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (subject !== "general") {
        saveTutorExchange(profile.id, subject, [
          { role: "user", content: text },
          { role: "assistant", content: reply },
        ]).catch((err: Error) => setLoadError(err.message));
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      const errText =
        err instanceof Error
          ? err.message
          : "AI Tutor could not respond right now. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          subject,
          role: "assistant",
          content: errText,
          createdAt: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void handleSend(input);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-9.5rem)] min-h-[540px] max-w-[920px] mx-auto gap-4">
      {/* Subject Context Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubject("general")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subject === "general"
                ? "bg-ink text-white"
                : "bg-surface border border-line text-ink-secondary hover:bg-surface-subtle"
            }`}
          >
            All Subjects
          </button>
          {SUBJECT_LIST.map((id) => {
            const cfg = SUBJECT_CONFIG[id];
            const active = subject === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubject(id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? `${cfg.badgeBgClass} text-white`
                    : "bg-surface border border-line text-ink-secondary hover:bg-surface-subtle"
                }`}
              >
                {cfg.name}
              </button>
            );
          })}
        </div>

        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              abortRef.current?.abort();
              setMessages([]);
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear View
          </Button>
        )}
      </div>

      <LoadError message={loadError} />
      {subject === "general" && (
        <p className="text-xs text-ink-muted">
          "All Subjects" chats are not saved. Choose a subject to keep your history.
        </p>
      )}

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {loadingHistory ? (
            <p className="text-sm text-ink-muted text-center py-10">
              Loading conversation history...
            </p>
          ) : messages.length === 0 ? (
            <div className="max-w-lg mx-auto py-8 sm:py-12 text-center space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-ink">
                  Ask your Muallim AI Tutor
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Get clear, patient explanations for homework questions, tricky concepts, or exam revision in{" "}
                  {subject === "general" ? "any subject" : SUBJECT_CONFIG[subject].name}.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-left">
                {QUICK_PROMPTS[subject].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleSend(prompt)}
                    className="p-3.5 rounded-xl bg-surface-subtle/70 border border-line hover:border-sky-brand/50 hover:bg-sky-soft/40 text-sm text-ink transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <span className="text-[11px] font-semibold text-ink-muted mb-1 px-1">
                  {msg.role === "user" ? "You" : "Muallim Tutor"}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-sky-brand text-white text-sm leading-relaxed"
                      : msg.isError
                      ? "bg-coral-soft border border-coral-border text-coral text-sm leading-relaxed"
                      : "bg-surface-subtle/80 border border-line text-ink"
                  }`}
                >
                  {msg.role === "assistant" && !msg.isError ? (
                    <FormattedTutorMessage content={msg.content} />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex flex-col items-start">
              <span className="text-[11px] font-semibold text-ink-muted mb-1 px-1">
                Muallim Tutor
              </span>
              <div className="bg-surface-subtle border border-line rounded-2xl px-4 py-3 text-sm text-ink-muted">
                Thinking through your question...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={onSubmit} className="p-4 border-t border-line bg-surface">
          <div className="flex items-end gap-2.5 bg-surface-subtle border border-line-strong rounded-2xl p-2 focus-within:border-sky-brand focus-within:ring-2 focus-within:ring-sky-brand/20">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={2}
              placeholder="Ask a question or paste a problem you are working on..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none resize-none"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="mb-0.5"
            >
              Send
              <Send className="w-3.5 h-3.5" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
