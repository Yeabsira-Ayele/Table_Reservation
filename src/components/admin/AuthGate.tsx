"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { api , ApiError } from "@/lib/api";
// Asks the backend who is signed in. No session (401) sends you to the login page.
// This only protects the screen: the backend still guards the data.
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ok" | "offline">("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then(() => live && setStatus("ok"))
      .catch((e) => {
        if (!live) return;
        if (e instanceof ApiError && e.status === 401) router.replace("/admin/login");
        else setStatus("offline");
      });
    return () => { live = false; };
  }, [router, attempt]);

  if (status === "ok") return <>{children}</>;
  if (status === "offline") {
    return (
      <StateMessage title="Can't reach the server" description="Check that the backend is running, then try again.">
        <Button onClick={() => { setStatus("checking"); setAttempt((a) => a + 1); }}>Try again</Button>
      </StateMessage>
    );
  }
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="mb-6 h-8 w-40" />
      <Skeleton className="h-64" />
    </div>
  );
}
