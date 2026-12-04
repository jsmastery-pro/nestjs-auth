"use client";

import { X } from "lucide-react";
import { useId, type ReactNode, type RefObject } from "react";

import { cn } from "@/lib/utils";

type DialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
  description?: string;
  className?: string;
};

// Native <dialog> gives the focus trap, Escape-to-close, focus restore, and
// an inert background for free. Padding sits on the inner div so a click on
// the dialog element itself is unambiguously a backdrop click.
export function Dialog({
  ref,
  title,
  children,
  description,
  className,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close();
        }
      }}
      className={cn(
        "m-auto w-full max-w-form rounded-lg border border-line bg-surface text-chalk",
        "backdrop:bg-ink/80",
        className,
      )}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-base font-medium text-chalk">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => ref.current?.close()}
            className="focus-ring -mr-1 -mt-1 rounded-md p-1 text-muted transition-colors duration-150 hover:text-chalk"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}
