"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { Alert } from "@/components/ui/alert";
import { AlertRegion } from "@/components/ui/alert-region";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { authApi, getErrorMessage } from "@/lib/api";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validation";

type State =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "success" };

export function ChangePasswordForm() {
  const [state, setState] = useState<State>({ status: "idle" });

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onBlur",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const newPassword = useWatch({ control, name: "newPassword" });
  const isSubmitting = state.status === "submitting";

  async function onSubmit(values: ChangePasswordValues) {
    setState({ status: "submitting" });

    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
    } catch (error) {
      setState({ status: "error", message: getErrorMessage(error) });
      return;
    }

    reset();
    setState({ status: "success" });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <AlertRegion>
        {state.status === "error" ? <Alert>{state.message}</Alert> : null}
        {state.status === "success" ? (
          <Alert variant="ok">
            Password updated. Other sessions have been signed out.
          </Alert>
        ) : null}
      </AlertRegion>

      <Field
        label="Current password"
        error={errors.currentPassword?.message}
      >
        {(a11y) => (
          <PasswordInput
            {...a11y}
            {...register("currentPassword")}
            autoComplete="current-password"
            disabled={isSubmitting}
          />
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <Field
          label="New password"
          error={errors.newPassword?.message}
          hint="At least 8 characters."
        >
          {(a11y) => (
            <PasswordInput
              {...a11y}
              {...register("newPassword")}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
          )}
        </Field>
        <PasswordStrengthMeter password={newPassword} />
      </div>

      <Field
        label="Confirm new password"
        error={errors.confirmNewPassword?.message}
      >
        {(a11y) => (
          <PasswordInput
            {...a11y}
            {...register("confirmNewPassword")}
            autoComplete="new-password"
            disabled={isSubmitting}
          />
        )}
      </Field>

      <Button
        type="submit"
        loading={isSubmitting}
        className="mt-1 w-full sm:w-auto sm:self-start"
      >
        {isSubmitting ? "Updating password" : "Update password"}
      </Button>
    </form>
  );
}
