"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AuthHeader } from "@/components/auth/auth-header";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { StatusLine } from "@/components/auth/status-line";
import { useFormProgress } from "@/components/auth/form-progress";
import { Alert } from "@/components/ui/alert";
import { AlertRegion } from "@/components/ui/alert-region";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { ResetTokenPanel } from "@/components/auth/reset-token-panel";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError, authApi, getErrorMessage } from "@/lib/api";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validation";

type State =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "invalid-token" }
  | { status: "success" };

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, setState] = useState<State>({ status: "idle" });
  const { reportChange } = useFormProgress();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const password = useWatch({ control, name: "password" });
  const isSubmitting = state.status === "submitting";

  async function onSubmit(values: ResetPasswordValues) {
    setState({ status: "submitting" });

    try {
      await authApi.resetPassword({ token, password: values.password });
    } catch (error) {
      // 400 here means the token is wrong, used, or expired.
      if (error instanceof ApiError && error.status === 400) {
        setState({ status: "invalid-token" });
        return;
      }

      setState({ status: "error", message: getErrorMessage(error) });
      return;
    }

    setState({ status: "success" });
  }

  if (state.status === "invalid-token") {
    return <ResetTokenPanel state="invalid" />;
  }

  if (state.status === "success") {
    return (
      <>
        <AuthHeader
          eyebrow={<StatusLine label="Password updated" tone="ok" />}
          title="Password updated"
          subline="Every device was signed out. Sign in with your new password."
        />
        <ButtonLink href="/signin" className="w-full">
          Continue to sign in
        </ButtonLink>
      </>
    );
  }

  return (
    <>
      <AuthHeader
        title="Set a new password"
        subline="Choose something you haven't used before."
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

        <div className="flex flex-col gap-2">
          <Field
            label="New password"
            error={errors.password?.message}
            hint="At least 8 characters."
          >
            {(a11y) => (
              <PasswordInput
                {...a11y}
                {...register("password")}
                autoComplete="new-password"
                disabled={isSubmitting}
              />
            )}
          </Field>
          <PasswordStrengthMeter password={password} />
        </div>

        <Field
          label="Confirm new password"
          error={errors.confirmPassword?.message}
        >
          {(a11y) => (
            <PasswordInput
              {...a11y}
              {...register("confirmPassword")}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
          )}
        </Field>

        <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
          {isSubmitting ? "Updating password" : "Update password"}
        </Button>
      </form>
    </>
  );
}
