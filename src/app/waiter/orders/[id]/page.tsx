import type { Metadata } from "next";
import { WaiterOrderDetailView } from "@/components/orders/WaiterOrderDetailView";

// Behind the sign-in check (WaiterShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Order details · Waiter" };

export default function WaiterOrderDetailPage() {
  return <WaiterOrderDetailView />;
}
