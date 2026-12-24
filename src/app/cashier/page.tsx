import type { Metadata } from "next";
import { CashierOrdersView } from "@/components/orders/CashierOrdersView";

// Behind the sign-in check (CashierShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Orders queue · Cashier" };

export default function CashierOrdersPage() {
  return <CashierOrdersView />;
}
