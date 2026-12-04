"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthHeader } from "@/components/auth/auth-header";
import { StatusLine } from "@/components/auth/status-line";
import { useFormProgress } from "@/components/auth/form-progress";
import { Alert } from "@/components/ui/alert";
import { AlertRegion } from "@/components/ui/alert-region";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authApi, getErrorMessage } from "@/lib/api";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation";

type State =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "success"; email: string };

export function ForgotPasswordForm() {
  const [state, setState] = useState<State>({ status: "idle" });
  const { reportChange } = useFormProgress();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: { email: "" },
  });

  const isSubmitting = state.status === "submitting";

  async function onSubmit(values: ForgotPasswordValues) {
    setState({ status: "submitting" });

    try {
      await authApi.forgotPassword(values.email);
    } catch (error) {
      setState({ status: "error", message: getErrorMessage(error) });
      return;
    }

    setState({ status: "success", email: values.email });
  }

  // The copy never confirms the address exists, so it reads the same
  // whether or not the account is real.
  if (state.status === "success") {
    return (
      <AuthHeader
        eyebrow={<StatusLine label="Request sent" tone="muted" />}
        title="Check your email"
        subline={`If ${state.email} is registered, a reset link is on its way.`}
      />
    );
  }

  return (
    <>
      <AuthHeader
        title="Reset your password"
        subline="We'll email you a link to set a new one."
      />

      <form
        noValidate
        onChange={reportChange}
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        <AlertRegion>
          {state.status === "error" ? <Alert>{state.message}</Alert> : null}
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

        <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
          {isSubmitting ? "Sending reset link" : "Send reset link"}
        </Button>
      </form>
    </>
  );
}
