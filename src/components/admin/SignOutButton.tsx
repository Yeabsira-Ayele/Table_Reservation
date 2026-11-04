"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, humanizeApiError } from "@/lib/api";
import { useRoomEditorContext } from "@/providers/RoomEditorProvider";

export function SignOutButton() {
  const router = useRouter();
  const { editor } = useRoomEditorContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    if (editor?.unsaved && !window.confirm('You have unsaved room changes. Sign out and discard them?')) return;
    setBusy(true);
    setError(null);
    try {
      await api("/auth/sign-out", { method: "POST" });
      router.replace("/admin/login");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span role="alert" className="text-xs text-danger">{error}</span>}
      <Button variant="outline" size="sm" onClick={signOut} disabled={busy}>Sign out</Button>
    </div>
  );
}
