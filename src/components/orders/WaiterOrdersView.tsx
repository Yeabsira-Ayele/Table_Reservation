"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/OrderStatusBadges";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { formatMoney, listMyOrders } from "@/lib/ordersApi";
import type { OrderRecord } from "@/types/orders";

export function WaiterOrdersView() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [businessDate, setBusinessDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await listMyOrders({ includeUnpaid: true });
      setOrders(res.orders);
      setBusinessDate(res.currentBusinessDate);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">My orders</h1>
          {businessDate && (
            <p className="text-xs text-muted-foreground">
              Business day: {businessDate} (rolls over at 4:00 AM)
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={load}>
            Refresh
          </Button>
          <Link
            href="/waiter/new"
            className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            New order
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading your orders…</p>
      ) : orders.length === 0 ? (
        <StateMessage
          title="No orders yet"
          description="Submit your first order from the menu to see it tracked here."
        >
          <Link
            href="/waiter/new"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            Create order
          </Link>
        </StateMessage>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/waiter/orders/${order.id}`}
              className="block rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    Order #{order.orderNumber} · {order.table ? order.table.name : "Takeaway"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.items.filter((i) => !i.removedAt).length} item(s) · {order.businessDate}
                    {order.isCarryover && (
                      <span className="ml-1 font-semibold text-danger">
                        (Unpaid {order.ageDays}d old)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Total: <strong className="text-foreground">{formatMoney(order.totalAmount)} ETB</strong>
                </span>
                {Number(order.balanceDue) > 0 && order.orderStatus !== "voided" && (
                  <span className="text-xs font-medium text-danger">
                    Due: {formatMoney(order.balanceDue)} ETB
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
