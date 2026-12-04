import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthHeader } from "@/components/auth/auth-header";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <>
      <AuthHeader
        title="Create your account"
        subline="Takes about a minute."
      />
      <SignUpForm />
      <AuthFooterLink
        label="Already have an account?"
        href="/signin"
        cta="Sign in"
      />
    </>
  );
}
