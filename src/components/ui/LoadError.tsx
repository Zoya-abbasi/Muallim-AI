import { AlertCircle } from "lucide-react";

export function LoadError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-2xl border p-4 flex items-start gap-3 text-xs leading-relaxed bg-coral-soft border-coral-border text-coral">
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
      <p>{message}</p>
    </div>
  );
}
