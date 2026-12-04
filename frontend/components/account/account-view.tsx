"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ProfileCard } from "@/components/account/profile-card";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, authApi, getErrorMessage, type User } from "@/lib/api";

type State =
  | { status: "loading" }
  | { status: "ready"; user: User }
  | { status: "error"; message: string };

// The real protection is the AuthGuard on GET /auth/me. This page just asks
// "who am I?" and sends you to sign in if the API says 401.
export function AccountView() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;

    authApi
      .me()
      .then(({ user }) => {
        if (active) setState({ status: "ready", user });
      })
      .catch((error: unknown) => {
        if (!active) return;

        if (error instanceof ApiError && error.status === 401) {
          router.replace("/signin");
          return;
        }

        setState({ status: "error", message: getErrorMessage(error) });
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return <Spinner className="text-muted" />;
  }

  if (state.status === "error") {
    return <Alert>{state.message}</Alert>;
  }

  return <ProfileCard user={state.user} />;
}
