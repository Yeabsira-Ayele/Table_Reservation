import type { Metadata } from "next";
import Link from "next/link";
import { WaiterOrderForm } from "@/components/orders/WaiterOrderForm";

// Behind the sign-in check (WaiterShell -> RoleGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "New order · Waiter" };

export default function NewWaiterOrderPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold">New order</h1>
          <p className="text-xs text-muted-foreground">Exact menu prices, VAT included.</p>
        </div>
        <Link href="/waiter" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to my orders
        </Link>
      </div>
      <WaiterOrderForm mode="create" />
    </div>
  );
}
