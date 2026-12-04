import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AlertRegionProps = {
  children: ReactNode;
  className?: string;
};

export function AlertRegion({ children, className }: AlertRegionProps) {
  return (
    <div aria-live="polite" className={cn("empty:hidden", className)}>
      {children}
    </div>
  );
}
