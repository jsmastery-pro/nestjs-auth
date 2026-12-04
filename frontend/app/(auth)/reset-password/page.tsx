import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ResetTokenPanel } from "@/components/auth/reset-token-panel";
import { tokenParamSchema } from "@/lib/validation";

export default async function ResetPasswordPage(
  props: PageProps<"/reset-password">,
) {
  const params = await props.searchParams;
  const token = tokenParamSchema.parse(params.token);

  // The API checks the token when the form is submitted. If it's wrong or
  // expired, the form switches to the "invalid link" panel.
  return (
    <>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <ResetTokenPanel state="missing" />
      )}
      <AuthFooterLink href="/signin" cta="Back to sign in" />
    </>
  );
}
