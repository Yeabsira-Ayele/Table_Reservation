"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { ApiError, api, humanizeApiError } from "@/lib/api";
// Asks the backend who is signed in. No session (401) sends you to the login page.
// This only protects the screen: the backend still guards the data.
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ok" | "offline" | "denied">("checking");
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then(() => live && setStatus("ok"))
      .catch((e) => {
        if (!live) return;
        if (e instanceof ApiError && e.status === 401) router.replace("/admin/login");
        else {
          setFailure(humanizeApiError(e));
          setStatus(e instanceof ApiError && e.status === 403 ? "denied" : "offline");
        }
      });
    return () => { live = false; };
  }, [router, attempt]);

  if (status === "ok") return <>{children}</>;
  if (status === "offline" || status === "denied") {
    return (
      <StateMessage title={status === "denied" ? "Access restricted" : "Can't verify your session"} description={failure ?? "Check your connection, then try again."}>
        <Button onClick={() => { setStatus("checking"); setAttempt((a) => a + 1); }}>Try again</Button>
      </StateMessage>
    );
  }
  return (
    <div role="status" aria-label="Loading admin session" aria-busy="true">
      <Skeleton className="mb-6 h-8 w-40" />
      <Skeleton className="h-64" />
    </div>
  );
}
