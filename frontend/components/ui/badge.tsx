import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  variant?: "ok" | "muted";
  className?: string;
};

const variantClasses = {
  ok: "border-ok text-ok",
  muted: "border-line text-muted",
};

export function Badge({ children, variant = "muted", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-0.5 font-mono text-xs uppercase tracking-label",
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
