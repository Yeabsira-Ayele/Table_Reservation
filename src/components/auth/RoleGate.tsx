"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { ApiError, humanizeApiError } from "@/lib/api";
import { getCurrentUser, homePathForRole, type AuthUser } from "@/lib/authApi";

const SessionUserContext = createContext<AuthUser | null>(null);

export function useSessionUser() {
  return useContext(SessionUserContext);
}

export function RoleGate({
  allowedRoles,
  children,
}: {
  allowedRoles: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ok" | "offline" | "denied">("checking");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const allowedKey = allowedRoles.join(",");

  useEffect(() => {
    let live = true;
    const allowed = new Set(allowedKey.split(","));
    getCurrentUser()
      .then((current) => {
        if (!live) return;
        const role = current.role ?? "";
        if (!allowed.has(role)) {
          router.replace(homePathForRole(role));
          return;
        }
        setUser(current);
        setStatus("ok");
      })
      .catch((err) => {
        if (!live) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/admin/login");
          return;
        }
        setFailure(humanizeApiError(err));
        setStatus(err instanceof ApiError && err.status === 403 ? "denied" : "offline");
      });
    return () => {
      live = false;
    };
  }, [router, allowedKey, attempt]);

  if (status === "ok" && user) {
    return (
      <SessionUserContext.Provider value={user}>
        {children}
      </SessionUserContext.Provider>
    );
  }

  if (status === "offline" || status === "denied") {
    return (
      <StateMessage
        title={status === "denied" ? "Access restricted" : "Can't verify your session"}
        description={failure ?? "Check your connection, then try again."}
      >
        <Button onClick={() => { setStatus("checking"); setAttempt((a) => a + 1); }}>
          Try again
        </Button>
      </StateMessage>
    );
  }

  return (
    <div role="status" aria-label="Checking session" aria-busy="true" className="mx-auto max-w-lg p-4">
      <Skeleton className="mb-4 h-8 w-40" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
