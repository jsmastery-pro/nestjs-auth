import { AuthHeader } from "@/components/auth/auth-header";
import { ResendVerificationButton } from "@/components/auth/resend-verification-button";
import { StatusLine } from "@/components/auth/status-line";
import { ButtonLink } from "@/components/ui/button-link";
import { Spinner } from "@/components/ui/spinner";

export type VerifyEmailState = "waiting" | "verifying" | "verified" | "invalid";

type VerifyEmailPanelProps = {
  state: VerifyEmailState;
  email: string;
};

type Panel = {
  status: string;
  tone: "muted" | "ok" | "danger";
  title: string;
  subline: string;
};

const PANELS: Record<VerifyEmailState, Panel> = {
  waiting: {
    status: "Link sent",
    tone: "muted",
    title: "Verify your email",
    subline: "We sent you a link. Open it to finish setting up your account.",
  },
  verifying: {
    status: "Verifying",
    tone: "muted",
    title: "Checking your link",
    subline: "This only takes a moment.",
  },
  verified: {
    status: "Verified",
    tone: "ok",
    title: "Email verified",
    subline: "Your account is ready. Sign in to continue.",
  },
  invalid: {
    status: "Link invalid",
    tone: "danger",
    title: "That link is invalid or has expired",
    subline:
      "Links last 24 hours, and only the newest one works. Sign in to get a new one.",
  },
};

export function VerifyEmailPanel({ state, email }: VerifyEmailPanelProps) {
  const panel = PANELS[state];

  const subline =
    state === "waiting" && email
      ? `We sent a link to ${email}. Open it to finish setting up your account.`
      : panel.subline;

  return (
    <>
      <AuthHeader
        eyebrow={<StatusLine label={panel.status} tone={panel.tone} />}
        title={panel.title}
        subline={subline}
      />

      {state === "verifying" ? (
        <Spinner className="text-muted" />
      ) : state === "verified" ? (
        <ButtonLink href="/signin" className="w-full">
          Continue to sign in
        </ButtonLink>
      ) : state === "waiting" && email ? (
        <ResendVerificationButton email={email} />
      ) : null}
    </>
  );
}
