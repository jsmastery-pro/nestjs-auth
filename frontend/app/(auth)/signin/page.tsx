import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthHeader } from "@/components/auth/auth-header";
import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <>
      <AuthHeader title="Sign in" subline="Welcome back." />
      <SignInForm />
      <AuthFooterLink
        label="New here?"
        href="/signup"
        cta="Create an account"
      />
    </>
  );
}
