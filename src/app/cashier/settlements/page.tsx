import type { Metadata } from "next";
import { CashierSettlementsView } from "@/components/orders/CashierSettlementsView";

// Behind the sign-in check (CashierShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Settlements · Cashier" };

export default function CashierSettlementsPage() {
  return <CashierSettlementsView />;
}
