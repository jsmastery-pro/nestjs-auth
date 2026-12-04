import { cn } from "@/lib/utils";

type StatusTone = "muted" | "ok" | "danger";

type StatusLineProps = {
  label: string;
  tone: StatusTone;
};

const TONE_CLASSES: Record<StatusTone, string> = {
  muted: "text-muted",
  ok: "text-ok",
  danger: "text-danger",
};

export function StatusLine({ label, tone }: StatusLineProps) {
  return (
    <p
      className={cn(
        "font-mono text-xs uppercase tracking-label",
        TONE_CLASSES[tone],
      )}
    >
      Status &middot; {label}
    </p>
  );
}
