import { AuthShell } from "@/components/auth/auth-shell";
import { FormProgressProvider } from "@/components/auth/form-progress";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <FormProgressProvider>
      <AuthShell>{children}</AuthShell>
    </FormProgressProvider>
  );
}
