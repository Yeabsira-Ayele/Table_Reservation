import type { Metadata } from "next";
import { CashierOrderDetailView } from "@/components/orders/CashierOrderDetailView";

// Behind the sign-in check (CashierShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Order details · Cashier" };

export default function CashierOrderDetailPage() {
  return <CashierOrderDetailView />;
}
