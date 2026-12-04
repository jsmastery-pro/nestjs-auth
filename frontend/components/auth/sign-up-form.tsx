"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { useFormProgress } from "@/components/auth/form-progress";
import { Alert } from "@/components/ui/alert";
import { AlertRegion } from "@/components/ui/alert-region";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError, authApi, getErrorMessage } from "@/lib/api";
import { signUpSchema, type SignUpValues } from "@/lib/validation";

type State =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string };

export function SignUpForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "idle" });
  const { reportChange } = useFormProgress();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
    defaultValues: { name: "", email: "", password: "" },
  });

  const password = useWatch({ control, name: "password" });
  const isSubmitting = state.status === "submitting";

  async function onSubmit(values: SignUpValues) {
    setState({ status: "submitting" });

    try {
      await authApi.signUp(values);
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof ApiError && error.status === 409
            ? "That email is already in use. Try signing in instead."
            : getErrorMessage(error),
      });
      return;
    }

    router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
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
      </AlertRegion>

      <Field label="Full name" error={errors.name?.message}>
        {(a11y) => (
          <Input
            {...a11y}
            {...register("name")}
            autoComplete="name"
            disabled={isSubmitting}
          />
        )}
      </Field>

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

      <div className="flex flex-col gap-2">
        <Field
          label="Password"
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

      <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? "Creating account" : "Create account"}
      </Button>
    </form>
  );
}
