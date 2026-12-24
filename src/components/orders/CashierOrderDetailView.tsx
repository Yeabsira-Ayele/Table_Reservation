"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSessionUser } from "@/components/auth/RoleGate";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { getOrder } from "@/lib/ordersApi";
import type { OrderRecord } from "@/types/orders";

export function CashierOrderDetailView() {
  const params = useParams<{ id: string }>();
  const user = useSessionUser();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getOrder(params.id)
      .then((data) => {
        if (live) setOrder(data);
      })
      .catch((err) => {
        if (live) setError(humanizeApiError(err));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [params.id]);

  return (
    <div className="space-y-4">
      <Link href="/cashier" className="inline-block text-sm text-muted-foreground hover:text-foreground">
        ← Back to orders queue
      </Link>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading order…</p>
      ) : error || !order ? (
        <StateMessage title="Could not load order" description={error || "Order not found."} />
      ) : (
        <OrderDetailPanel
          order={order}
          role={user?.role ?? "cashier"}
          onOrderUpdated={setOrder}
        />
      )}
    </div>
  );
}
