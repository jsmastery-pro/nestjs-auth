import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AlertProps = {
  children: ReactNode;
  variant?: "danger" | "ok";
  className?: string;
};

const variantClasses = {
  danger: "border-danger text-danger",
  ok: "border-ok text-ok",
};

export function Alert({ children, variant = "danger", className }: AlertProps) {
  return (
    <div
      className={cn(
        "rounded-md border bg-surface px-3 py-2 text-sm",
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
