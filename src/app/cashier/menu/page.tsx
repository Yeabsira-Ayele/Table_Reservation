import type { Metadata } from "next";
import { CashierMenuView } from "@/components/orders/CashierMenuView";

// Behind the sign-in check (CashierShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Menu · Cashier" };

export default function CashierMenuPage() {
  return <CashierMenuView />;
}
