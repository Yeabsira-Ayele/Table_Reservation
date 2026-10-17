"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

 async function signOut() {
  setBusy(true);
  try { await api("/auth/sign-out", { method: "POST" }); } catch { /* leave anyway */ }
  router.replace("/admin/login");
  setBusy(false);
}

  return <Button variant="outline" size="sm" onClick={signOut} disabled={busy}>Sign out</Button>;
}
