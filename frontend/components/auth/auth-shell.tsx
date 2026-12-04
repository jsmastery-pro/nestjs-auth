import type { ReactNode } from "react";

import { FlowLedger } from "@/components/auth/flow-ledger";
import { Wordmark } from "@/components/ui/wordmark";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      <div className="flex flex-1 flex-col bg-ink">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 lg:hidden">
          <Wordmark className="text-xs" />
          <FlowLedger variant="inline" />
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-form animate-rise">
            <Wordmark className="mb-10 hidden text-xs lg:block" />
            {children}
          </div>
        </div>
      </div>

      {/* Rendered first on wide screens but kept second in the DOM, so a
          screen reader reaches the form before the brand copy. */}
      <div className="hidden flex-1 items-center justify-center border-line bg-surface px-12 py-16 lg:order-first lg:flex lg:border-r">
        <div className="w-full max-w-form">
          <Wordmark className="text-sm" />
          <p className="mt-3 text-2xl font-medium text-chalk">
            Advanced Authentication
          </p>
          <p className="mt-6 text-sm text-muted">
            Session-based authentication built from scratch with NestJS and
            Postgres. Every piece by hand.
          </p>

          <div className="mt-14">
            <p className="font-mono text-xs uppercase tracking-label text-muted">
              Flow ledger
            </p>
            <div className="mt-4 border-t border-line pt-5">
              <FlowLedger variant="panel" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
