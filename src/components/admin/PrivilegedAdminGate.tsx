"use client";

import type { ReactNode } from "react";
import { useAdminRole } from "@/components/admin/AuthGate";
import { StateMessage } from "@/components/ui/state-message";

export function PrivilegedAdminGate({
  description,
  children,
}: {
  description: string;
  children: ReactNode;
}) {
  const role = useAdminRole();
  if (role !== "owner" && role !== "admin") {
    return <StateMessage title="Access restricted" description={description} />;
  }
  return <>{children}</>;
}
