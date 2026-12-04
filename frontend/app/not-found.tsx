import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { StatusLine } from "@/components/auth/status-line";

export default function NotFound() {
  return (
    <AuthShell>
      <AuthHeader
        eyebrow={<StatusLine label="Not found" tone="muted" />}
        title="That page doesn't exist"
        subline="Check the address, or head back to sign in."
      />
      <AuthFooterLink href="/signin" cta="Back to sign in" />
    </AuthShell>
  );
}
