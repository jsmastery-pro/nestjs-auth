"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";

import { useFormProgress } from "@/components/auth/form-progress";
import { cn } from "@/lib/utils";

type Step = {
  key: string;
  label: string;
};

const ROUTE_STEPS: { route: Route; steps: Step[] }[] = [
  {
    route: "/signup",
    steps: [
      { key: "name", label: "Type your full name" },
      { key: "email", label: "Type your email" },
      { key: "password", label: "Choose a password" },
    ],
  },
  {
    route: "/signin",
    steps: [
      { key: "email", label: "Type your email" },
      { key: "password", label: "Type your password" },
    ],
  },
  {
    route: "/verify-email",
    steps: [{ key: "link", label: "Open the link in your email" }],
  },
  {
    route: "/forgot-password",
    steps: [{ key: "email", label: "Type your email" }],
  },
  {
    route: "/reset-password",
    steps: [
      { key: "password", label: "Choose a new password" },
      { key: "confirmPassword", label: "Confirm your new password" },
    ],
  },
];

type FlowLedgerProps = {
  variant: "panel" | "inline";
  className?: string;
};

export function FlowLedger({ variant, className }: FlowLedgerProps) {
  const pathname = usePathname();
  const { filled } = useFormProgress();

  const steps =
    ROUTE_STEPS.find((entry) => entry.route === pathname)?.steps ?? [];

  if (steps.length === 0) {
    return null;
  }

  if (variant === "inline") {
    const pending = steps.find((step) => !filled[step.key]);

    return (
      <p
        className={cn(
          "truncate font-mono text-xs tracking-label text-muted",
          className,
        )}
      >
        {pending ? pending.label : "All fields filled"}
      </p>
    );
  }

  return (
    <ol className={cn("flex flex-col gap-3", className)}>
      {steps.map((step, index) => {
        const isDone = Boolean(filled[step.key]);

        return (
          <li
            key={step.key}
            className="flex items-center gap-3 font-mono text-xs tracking-label"
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 shrink-0 rounded-full transition-colors duration-150",
                isDone ? "bg-chalk" : "border border-line",
              )}
            />
            <span className={isDone ? "text-chalk" : "text-muted"}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className={isDone ? "text-chalk" : "text-muted"}>
              {step.label}
            </span>
            <span className="sr-only">
              {isDone ? "completed" : "not completed"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
