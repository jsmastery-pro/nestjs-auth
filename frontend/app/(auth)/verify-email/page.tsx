import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { VerifyEmail } from "@/components/auth/verify-email";
import { emailParamSchema, tokenParamSchema } from "@/lib/validation";

// Two ways to land here:
//   /verify-email?email=...  right after signup, "check your inbox"
//   /verify-email?token=...  from the link in the email
export default async function VerifyEmailPage(
  props: PageProps<"/verify-email">,
) {
  const params = await props.searchParams;
  const token = tokenParamSchema.parse(params.token);
  const email = emailParamSchema.parse(params.email);

  return (
    <>
      <VerifyEmail token={token} email={email} />
      <AuthFooterLink href="/signin" cta="Back to sign in" />
    </>
  );
}
