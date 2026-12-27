"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/OrderStatusBadges";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { formatMoney, listCashierOrders } from "@/lib/ordersApi";
import type { OrderRecord } from "@/types/orders";
import { useOrderLiveUpdates } from "@/hooks/useOrderLiveUpdates";

export function CashierOrdersView() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [carryoverCount, setCarryoverCount] = useState(0);
  const [businessDate, setBusinessDate] = useState("");
  const [showCarryoverOnly, setShowCarryoverOnly] = useState(false);
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const hasLoaded = useRef(false);

  const load = useCallback(async (quiet = false) => {
    const currentRequest = ++requestId.current;
    if (!quiet && !hasLoaded.current) setLoading(true);
    setError("");
    try {
      const res = await listCashierOrders({
        ...(businessDate && !showCarryoverOnly ? { businessDate } : {}),
        ...(orderStatus ? { orderStatus } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(showCarryoverOnly ? { unpaidCarryover: true } : {}),
      });
      if (currentRequest === requestId.current) {
        setOrders(res.orders);
        setCarryoverCount(res.carryoverUnpaidCount);
        if (!businessDate) setBusinessDate(res.currentBusinessDate);
        if (!hasLoaded.current) {
          hasLoaded.current = true;
          setLoading(false);
        }
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(humanizeApiError(err));
        if (!hasLoaded.current) setLoading(false);
      }
    } finally {
      if (currentRequest === requestId.current && hasLoaded.current) setLoading(false);
    }
  }, [businessDate, showCarryoverOnly, orderStatus, paymentStatus]);
  const liveStatus = useOrderLiveUpdates(load);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Orders queue</h1>
          <p className="text-xs text-muted-foreground">{liveStatus}</p>
          <p className="text-xs text-muted-foreground">
            Business day rolls over at 4:00 AM (UTC+3).
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            Refresh
          </Button>
          <Link
            href="/cashier/settlements"
            className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            End-of-day settlements
          </Link>
        </div>
      </div>

      {carryoverCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p>
            <strong>{carryoverCount}</strong> older unpaid or partial order{carryoverCount === 1 ? "" : "s"} carried over from previous business days.
          </p>
          <Button
            type="button"
            size="sm"
            variant={showCarryoverOnly ? "default" : "outline"}
            onClick={() => setShowCarryoverOnly((v) => !v)}
          >
            {showCarryoverOnly ? "Showing older unpaid" : "View older unpaid"}
          </Button>
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-4">
        <Input
          type="date"
          aria-label="Business date"
          disabled={showCarryoverOnly}
          value={businessDate}
          onChange={(e) => setBusinessDate(e.target.value)}
          className="h-10"
        />
        <Select
          aria-label="Order status"
          value={orderStatus}
          onChange={(e) => setOrderStatus(e.target.value)}
          className="h-10"
        >
          <option value="">All order statuses</option>
          <option value="open">Open</option>
          <option value="served">Served</option>
          <option value="voided">Voided</option>
        </Select>
        <Select
          aria-label="Payment status"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="h-10"
        >
          <option value="">All payment statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
        </Select>
        <Button
          type="button"
          variant={showCarryoverOnly ? "default" : "outline"}
          onClick={() => setShowCarryoverOnly((v) => !v)}
        >
          {showCarryoverOnly ? "Back to day view" : "Carry-over unpaid"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders…</p>
      ) : orders.length === 0 ? (
        <StateMessage
          title="No orders match these filters"
          description="Try selecting another business day or clearing the status filters."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/cashier/orders/${order.id}`}
              className="block rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    Order #{order.orderNumber} · {order.table ? order.table.name : "Takeaway"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Waiter: {order.waiter.name} · {order.businessDate}
                    {order.isCarryover && (
                      <span className="ml-1 font-semibold text-danger">
                        (Carry-over: {order.ageDays}d old)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">
                  Total: <strong className="text-foreground">{formatMoney(order.totalAmount)} ETB</strong> · Paid: {formatMoney(order.paidAmount)} ETB
                </span>
                {Number(order.balanceDue) > 0 && order.orderStatus !== "voided" && (
                  <span className="font-semibold text-danger">
                    Balance: {formatMoney(order.balanceDue)} ETB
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
