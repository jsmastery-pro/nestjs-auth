"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api";

export function SignOutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setIsSigningOut(true);

    try {
      // Deletes the session on the server and clears the cookie.
      await authApi.signOut();
    } catch {
      // Even if the request fails, leave the account page.
    }

    router.replace("/signin");
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      loading={isSigningOut}
      onClick={signOut}
    >
      {isSigningOut ? "Signing out" : "Sign out"}
    </Button>
  );
}
