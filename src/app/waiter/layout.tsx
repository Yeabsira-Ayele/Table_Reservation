import type { ReactNode } from "react";
import { WaiterShell } from "@/components/auth/WaiterShell";

// Behind the sign-in check (RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export default function WaiterLayout({ children }: { children: ReactNode }) {
  return <WaiterShell>{children}</WaiterShell>;
}
