import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type LabelProps = ComponentProps<"label">;

export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "font-mono text-xs uppercase tracking-label text-muted",
        className,
      )}
      {...props}
    />
  );
}
