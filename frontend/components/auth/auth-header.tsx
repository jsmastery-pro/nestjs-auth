import type { ReactNode } from "react";

type AuthHeaderProps = {
  title: string;
  subline: string;
  eyebrow?: ReactNode;
};

export function AuthHeader({ title, subline, eyebrow }: AuthHeaderProps) {
  return (
    <div className="mb-8">
      {eyebrow ? <div className="mb-3">{eyebrow}</div> : null}
      <h1 className="text-2xl font-medium text-chalk">{title}</h1>
      <p className="mt-2 text-sm text-muted">{subline}</p>
    </div>
  );
}
