"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/authApi";

export function SimpleSignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
    } finally {
      router.replace("/admin/login");
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" loading={busy} onClick={handleSignOut}>
      Sign out
    </Button>
  );
}
