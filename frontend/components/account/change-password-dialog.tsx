"use client";

import { useRef } from "react";

import { ChangePasswordForm } from "@/components/account/change-password-form";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export function ChangePasswordDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button type="button" onClick={() => dialogRef.current?.showModal()}>
        Change password
      </Button>

      <Dialog
        ref={dialogRef}
        title="Change password"
        description="Changing your password signs out every other session."
      >
        <ChangePasswordForm />
      </Dialog>
    </>
  );
}
