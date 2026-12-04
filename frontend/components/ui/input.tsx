import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type InputProps = ComponentProps<"input">;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "focus-ring w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-chalk transition-colors duration-150",
        "placeholder:text-muted hover:border-muted",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}
