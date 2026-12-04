import { AuthHeader } from "@/components/auth/auth-header";
import { StatusLine } from "@/components/auth/status-line";
import { ButtonLink } from "@/components/ui/button-link";

export type ResetTokenState = "missing" | "invalid";

type ResetTokenPanelProps = {
  state: ResetTokenState;
};

type Panel = {
  status: string;
  tone: "muted" | "danger";
  title: string;
  subline: string;
};

const PANELS: Record<ResetTokenState, Panel> = {
  missing: {
    status: "No link",
    tone: "muted",
    title: "This page needs a reset link",
    subline: "Open the link from your email, or request a new one.",
  },
  invalid: {
    status: "Link invalid",
    tone: "danger",
    title: "That link is invalid or has expired",
    subline:
      "Reset links last 60 minutes, and only the newest one works. Request a new one.",
  },
};

export function ResetTokenPanel({ state }: ResetTokenPanelProps) {
  const panel = PANELS[state];

  return (
    <>
      <AuthHeader
        eyebrow={<StatusLine label={panel.status} tone={panel.tone} />}
        title={panel.title}
        subline={panel.subline}
      />
      <ButtonLink href="/forgot-password" variant="secondary" className="w-full">
        Request a new link
      </ButtonLink>
    </>
  );
}
