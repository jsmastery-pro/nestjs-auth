import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type CardProps = {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
};

export function Card({ children, title, description, className }: CardProps) {
  return (
    <section
      className={cn(
        "rounded-lg border border-line bg-surface p-6",
        className,
      )}
    >
      {title ? (
        <h2 className="text-base font-medium text-chalk">{title}</h2>
      ) : null}
      {description ? (
        <p className="mt-1 text-sm text-muted">{description}</p>
      ) : null}
      <div className={cn(title || description ? "mt-6" : null)}>{children}</div>
    </section>
  );
}
