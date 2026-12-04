import type { Route } from "next";
import Link from "next/link";

type AuthFooterLinkProps = {
  href: Route;
  cta: string;
  label?: string;
};

export function AuthFooterLink({ href, cta, label }: AuthFooterLinkProps) {
  return (
    <p className="mt-8 text-sm text-muted">
      {label ? `${label} ` : null}
      <Link
        href={href}
        className="focus-ring rounded-sm text-chalk underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-chalk"
      >
        {cta}
      </Link>
    </p>
  );
}
