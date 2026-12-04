import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <>
      <ForgotPasswordForm />
      <AuthFooterLink label="Remembered it?" href="/signin" cta="Sign in" />
    </>
  );
}
