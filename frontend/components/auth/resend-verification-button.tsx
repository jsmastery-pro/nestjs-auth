"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authApi, getErrorMessage } from "@/lib/api";

type ResendState = "idle" | "sending" | "sent" | "error";

type ResendVerificationButtonProps = {
  email: string;
};

export function ResendVerificationButton({
  email,
}: ResendVerificationButtonProps) {
  const [state, setState] = useState<ResendState>("idle");
  const [error, setError] = useState("");

  async function resend() {
    setState("sending");

    try {
      await authApi.resendVerification(email);
    } catch (err) {
      setError(getErrorMessage(err));
      setState("error");
      return;
    }

    setState("sent");
  }

  if (state === "sent") {
    return (
      <p className="font-mono text-xs tracking-label text-muted">
        Link sent to {email}
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {state === "error" ? (
        <p className="font-mono text-xs tracking-label text-danger">{error}</p>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={state === "sending"}
        onClick={resend}
      >
        {state === "sending" ? "Sending" : "Resend verification link"}
      </Button>
    </div>
  );
}
