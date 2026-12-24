import type { ReactNode } from "react";
import { CashierShell } from "@/components/auth/CashierShell";

// Behind the sign-in check (RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export default function CashierLayout({ children }: { children: ReactNode }) {
  return <CashierShell>{children}</CashierShell>;
}
