"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSessionUser } from "@/components/auth/RoleGate";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { getOrder } from "@/lib/ordersApi";
import type { OrderRecord } from "@/types/orders";
import { useOrderLiveUpdates } from "@/hooks/useOrderLiveUpdates";

export function CashierOrderDetailView() {
  const params = useParams<{ id: string }>();
  const user = useSessionUser();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const loadedOrderId = useRef<string | null>(null);

  const load = useCallback(async (quiet = false) => {
    const currentRequest = ++requestId.current;
    if (!quiet && loadedOrderId.current !== params.id) {
      setOrder(null);
      setLoading(true);
    }
    setError("");
    try {
      const next = await getOrder(params.id);
      if (currentRequest === requestId.current) {
        if (next.id !== params.id) return;
        setOrder(next);
        loadedOrderId.current = params.id;
        setLoading(false);
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(humanizeApiError(err));
        if (loadedOrderId.current !== params.id) setLoading(false);
      }
    } finally {
      if (currentRequest === requestId.current && loadedOrderId.current === params.id) setLoading(false);
    }
  }, [params.id]);
  const liveStatus = useOrderLiveUpdates(load);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4">
      <Link href="/cashier" className="inline-block text-sm text-muted-foreground hover:text-foreground">
        ← Back to orders queue
      </Link>
      <p className="text-xs text-muted-foreground">{liveStatus}</p>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading order…</p>
      ) : !order ? (
        <StateMessage title="Could not load order" description={error || "Order not found."} />
      ) : (
        <>
          {error && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-xs text-danger">
              {error}
            </p>
          )}
          <OrderDetailPanel
            order={order}
            role={user?.role ?? "cashier"}
            onOrderUpdated={setOrder}
          />
        </>
      )}
    </div>
  );
}
