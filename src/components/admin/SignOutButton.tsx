"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, humanizeApiError } from "@/lib/api";
import { useAdminFeedback } from "@/providers/AdminFeedbackProvider";
import { useRoomEditorContext } from "@/providers/RoomEditorProvider";

export function SignOutButton() {
  const router = useRouter();
  const { confirm, notify } = useAdminFeedback();
  const { editor } = useRoomEditorContext();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    if (editor?.unsaved && !await confirm({
      title: 'Discard unsaved room changes?',
      message: 'You have unsaved room changes. Sign out and discard them?',
      confirmLabel: 'Sign out',
      variant: 'destructive',
    })) return;
    setBusy(true);
    try {
      await api("/auth/sign-out", { method: "POST" });
      router.replace("/admin/login");
    } catch (cause) {
      notify("error", humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={signOut} loading={busy}>Sign out</Button>
    </div>
  );
}
