"use client";

import { useEffect, useRef, useState } from "react";

import {
  VerifyEmailPanel,
  type VerifyEmailState,
} from "@/components/auth/verify-email-panel";
import { authApi } from "@/lib/api";

type VerifyEmailProps = {
  token: string;
  email: string;
};

export function VerifyEmail({ token, email }: VerifyEmailProps) {
  const [state, setState] = useState<VerifyEmailState>(
    token ? "verifying" : "waiting",
  );
  // A token works once. In development React runs effects twice, so this
  // stops the second run from sending an already-used token.
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) {
      return;
    }
    sent.current = true;

    // Sent from the page with JavaScript, not on page load by the server,
    // so link scanners that only fetch the URL don't use up the token.
    authApi
      .verifyEmail(token)
      .then(() => setState("verified"))
      .catch(() => setState("invalid"));
  }, [token]);

  return <VerifyEmailPanel state={state} email={email} />;
}
