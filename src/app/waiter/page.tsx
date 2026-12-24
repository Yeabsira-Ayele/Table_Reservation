import type { Metadata } from "next";
import { WaiterOrdersView } from "@/components/orders/WaiterOrdersView";

// Behind the sign-in check (WaiterShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "My orders · Waiter" };

export default function WaiterOrdersPage() {
  return <WaiterOrdersView />;
}
