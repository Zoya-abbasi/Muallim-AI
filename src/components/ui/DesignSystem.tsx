import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Subject } from "../../types/domain";
import { SUBJECT_CONFIG } from "../../data/subjects";
import { EmptyNotebookGraphic } from "../illustrations/PlatformIllustrations";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "mint" | "lavender";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-brand disabled:opacity-50 disabled:cursor-not-allowed";

  const sizes = {
    sm: "text-xs px-3.5 py-2",
    md: "text-sm px-4.5 py-2.5",
    lg: "text-sm px-6 py-3",
  }[size];

  const variants = {
    primary: "bg-sky-brand text-white hover:bg-sky-brand-hover shadow-sm",
    mint: "bg-mint text-white hover:bg-mint-deep shadow-sm",
    lavender: "bg-lavender text-white hover:bg-lavender-deep shadow-sm",
    secondary: "bg-surface text-ink border border-line-strong hover:bg-surface-subtle",
    ghost: "bg-transparent text-ink-secondary hover:text-ink hover:bg-surface-subtle",
  }[variant];

  return (
    <button type={type} className={`${base} ${sizes} ${variants} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`bg-surface rounded-2xl border border-line shadow-card ${className}`}>
      {children}
    </div>
  );
}

export function SubjectTag({ subject }: { subject: Subject }) {
  const cfg = SUBJECT_CONFIG[subject];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cfg.textClass}`}>
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: cfg.colorHex }}
        aria-hidden="true"
      />
      {cfg.name}
    </span>
  );
}

export function ProgressBar({
  value,
  colorClass = "bg-sky-brand",
  label,
  heightClass = "h-2.5",
}: {
  value: number;
  colorClass?: string;
  label?: string;
  heightClass?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`w-full ${heightClass} bg-surface-subtle rounded-full overflow-hidden`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  accent,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  accent?: string;
}) {
  return (
    <div className="bg-surface rounded-2xl border border-dashed border-line-strong p-8 sm:p-10 text-center space-y-4">
      <EmptyNotebookGraphic accent={accent} />
      <div className="max-w-md mx-auto space-y-1.5">
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-1 flex justify-center">{action}</div>}
    </div>
  );
}

/** Safe Markdown renderer for AI Tutor responses (no raw HTML injection) */
export function FormattedTutorMessage({ content }: { content: string }) {
  const blocks = content.split(/```([\s\S]*?)```/g);
  return (
    <div className="space-y-3 text-sm leading-relaxed text-ink">
      {blocks.map((block, index) => {
        if (index % 2 === 1) {
          const lines = block.trim().split("\n");
          const firstLine = lines[0]?.trim() || "";
          const hasLang = /^[a-zA-Z0-9_-]{1,16}$/.test(firstLine);
          const codeBody = hasLang ? lines.slice(1).join("\n") : lines.join("\n");
          return (
            <pre
              key={index}
              className="bg-ink text-white rounded-xl p-4 font-mono text-xs overflow-x-auto leading-relaxed"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        const paragraphs = block
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <div key={index} className="space-y-2">
            {paragraphs.map((paragraph, pIdx) => {
              const lines = paragraph.split("\n").map((l) => l.trimEnd());
              const isBullet = lines.every((l) => /^[-*]\s+/.test(l.trim()));
              const isOrdered = lines.every((l) => /^\d+[.)]\s+/.test(l.trim()));
              if (isBullet) {
                return (
                  <ul key={pIdx} className="list-disc pl-5 space-y-1 marker:text-sky-brand">
                    {lines.map((line, i) => (
                      <li key={i}>{formatInline(line.trim().replace(/^[-*]\s+/, ""))}</li>
                    ))}
                  </ul>
                );
              }
              if (isOrdered) {
                return (
                  <ol key={pIdx} className="list-decimal pl-5 space-y-1 marker:font-semibold marker:text-sky-brand">
                    {lines.map((line, i) => (
                      <li key={i}>{formatInline(line.trim().replace(/^\d+[.)]\s+/, ""))}</li>
                    ))}
                  </ol>
                );
              }
              return (
                <p key={pIdx} className="whitespace-pre-line">
                  {formatInline(paragraph)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function formatInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="font-mono text-xs bg-sky-soft text-sky-brand px-1.5 py-0.5 rounded-md"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}
