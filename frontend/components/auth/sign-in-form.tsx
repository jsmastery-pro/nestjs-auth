"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { ResendVerificationButton } from "@/components/auth/resend-verification-button";
import { useFormProgress } from "@/components/auth/form-progress";
import { Alert } from "@/components/ui/alert";
import { AlertRegion } from "@/components/ui/alert-region";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError, authApi, getErrorMessage } from "@/lib/api";
import { signInSchema, type SignInValues } from "@/lib/validation";

type State =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "unverified"; email: string };

export function SignInForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "idle" });
  const { reportChange } = useFormProgress();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  const isSubmitting = state.status === "submitting";

  async function onSubmit(values: SignInValues) {
    setState({ status: "submitting" });

    try {
      // On success the API sets the httpOnly session cookie.
      await authApi.signIn(values);
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        // Right password, but the email isn't verified yet.
        setState({ status: "unverified", email: values.email });
        return;
      }

      setState({
        status: "error",
        message:
          error instanceof ApiError && error.status === 401
            ? "Email or password is incorrect."
            : getErrorMessage(error),
      });
      return;
    }

    router.push("/account");
  }

  return (
    <form
      noValidate
      onChange={reportChange}
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <AlertRegion>
        {state.status === "error" ? <Alert>{state.message}</Alert> : null}
        {state.status === "unverified" ? (
          <Alert>
            <p>Verify your email before signing in.</p>
            <div className="mt-3">
              <ResendVerificationButton email={state.email} />
            </div>
          </Alert>
        ) : null}
      </AlertRegion>

      <Field label="Email" error={errors.email?.message}>
        {(a11y) => (
          <Input
            {...a11y}
            {...register("email")}
            type="email"
            autoComplete="email"
            disabled={isSubmitting}
          />
        )}
      </Field>

      <Field
        label="Password"
        error={errors.password?.message}
        action={
          <Link
            href="/forgot-password"
            className="focus-ring rounded-sm font-mono text-xs tracking-label text-muted underline decoration-line underline-offset-4 transition-colors duration-150 hover:text-chalk"
          >
            Forgot password?
          </Link>
        }
      >
        {(a11y) => (
          <PasswordInput
            {...a11y}
            {...register("password")}
            autoComplete="current-password"
            disabled={isSubmitting}
          />
        )}
      </Field>

      <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
