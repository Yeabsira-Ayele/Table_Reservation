"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/authApi";
import {
  INITIAL_SIMPLE_SIGN_OUT_BUSY,
  runSimpleSignOut,
} from "./simpleSignOutAction";

export function SimpleSignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(INITIAL_SIMPLE_SIGN_OUT_BUSY);

  async function handleSignOut() {
    await runSimpleSignOut(signOut, setBusy, () => router.replace("/admin/login"));
  }

  return (
    <Button type="button" variant="outline" size="sm" loading={busy} onClick={handleSignOut}>
      Sign out
    </Button>
  );
}
