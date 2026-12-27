"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { humanizeApiError } from "@/lib/api";
import {
  formatMoney,
  makeIdempotencyKey,
  markOrderServed,
  recordOrderPayment,
  removeOrderItem,
  reverseOrderPayment,
  updateOrderItemQuantity,
  voidOrder,
} from "@/lib/ordersApi";
import type { OrderRecord, PaymentCollector, PaymentMethod } from "@/types/orders";
import { OrderStatusBadge, PaymentStatusBadge } from "./OrderStatusBadges";
import { WaiterOrderForm } from "./WaiterOrderForm";

export function OrderDetailPanel({
  order,
  role,
  onOrderUpdated,
}: {
  order: OrderRecord;
  role: string;
  onOrderUpdated: (next: OrderRecord) => void;
}) {
  const isOwnerOrAdmin = role === "owner" || role === "admin";
  const isCashierOrAbove = role === "cashier" || isOwnerOrAdmin;
  const activeItems = order.items.filter((i) => !i.removedAt);
  const removedItems = order.items.filter((i) => Boolean(i.removedAt));
  const activePayments = order.payments.filter((p) => !p.reversedAt);
  const hasActivePayments = activePayments.length > 0;
  const hasSettledPayments = activePayments.some((p) => p.settlementId !== null);

  const canEditExistingItems =
    order.orderStatus !== "voided" &&
    !hasActivePayments &&
    (isCashierOrAbove || (role === "waiter" && order.orderStatus === "open"));

  const canVoid =
    order.orderStatus !== "voided" &&
    !hasSettledPayments &&
    (isOwnerOrAdmin || (role === "cashier" && !hasActivePayments));

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [showAddItems, setShowAddItems] = useState(false);

  // Payment form state
  const [paymentKey, setPaymentKey] = useState(() => makeIdempotencyKey());
  const [payAmount, setPayAmount] = useState(order.balanceDue);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("cash");
  const [payCollector, setPayCollector] = useState<PaymentCollector>("waiter");
  const [payRef, setPayRef] = useState("");

  // Item fix state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState(1);
  const [editReason, setEditReason] = useState("");

  // Void state
  const [showVoidForm, setShowVoidForm] = useState(false);
  const [voidReason, setVoidReason] = useState("");

  // Reverse payment state
  const [reversingPaymentId, setReversingPaymentId] = useState<string | null>(null);
  const [reverseReason, setReverseReason] = useState("");

  function applyUpdate(next: OrderRecord, message: string) {
    onOrderUpdated(next);
    setPayAmount(next.balanceDue);
    setNotice(message);
    setError("");
  }

  async function handleServe() {
    setBusyAction("serve");
    setError("");
    setNotice("");
    try {
      const next = await markOrderServed(order.id);
      applyUpdate(next, "Order marked as served.");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSaveQty(itemId: string) {
    if (editReason.trim().length < 3) {
      setError("Enter a short reason (at least 3 characters) to change the item quantity.");
      return;
    }
    setBusyAction(`qty-${itemId}`);
    setError("");
    setNotice("");
    try {
      const next = await updateOrderItemQuantity(order.id, itemId, {
        quantity: editQty,
        reason: editReason.trim(),
      });
      setEditingItemId(null);
      setEditReason("");
      applyUpdate(next, "Item quantity updated.");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleRemoveItem(itemId: string) {
    if (editReason.trim().length < 3) {
      setError("Enter a short reason (at least 3 characters) to remove this item.");
      return;
    }
    setBusyAction(`rm-${itemId}`);
    setError("");
    setNotice("");
    try {
      const next = await removeOrderItem(order.id, itemId, editReason.trim());
      setEditingItemId(null);
      setEditReason("");
      applyUpdate(next, "Item removed and logged.");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (busyAction === "pay") return;
    setBusyAction("pay");
    setError("");
    setNotice("");
    try {
      const next = await recordOrderPayment(order.id, {
        clientPaymentKey: paymentKey,
        amount: payAmount.trim(),
        method: payMethod,
        collectedBy: payCollector,
        ...(payRef.trim() ? { reference: payRef.trim() } : {}),
      });
      setPaymentKey(makeIdempotencyKey());
      setPayRef("");
      applyUpdate(next, "Payment recorded.");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleReversePayment(paymentId: string) {
    if (reverseReason.trim().length < 3) {
      setError("Enter a reason (at least 3 characters) to reverse this payment.");
      return;
    }
    setBusyAction(`rev-${paymentId}`);
    setError("");
    setNotice("");
    try {
      const next = await reverseOrderPayment(order.id, paymentId, reverseReason.trim());
      setReversingPaymentId(null);
      setReverseReason("");
      applyUpdate(next, "Payment reversed (record preserved for audit).");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleVoidOrder(e: React.FormEvent) {
    e.preventDefault();
    if (voidReason.trim().length < 3) {
      setError("Enter a reason (at least 3 characters) to void this order.");
      return;
    }
    setBusyAction("void");
    setError("");
    setNotice("");
    try {
      const next = await voidOrder(order.id, voidReason.trim());
      setShowVoidForm(false);
      setVoidReason("");
      applyUpdate(next, "Order voided.");
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold">Order #{order.orderNumber}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.table ? order.table.name : "Takeaway"} · Waiter: {order.waiter.name} · Business day: {order.businessDate}
            </p>
            {order.isCarryover && (
              <p className="mt-1 text-xs font-medium text-danger">
                Carry-over unpaid order ({order.ageDays} day{order.ageDays === 1 ? "" : "s"} old)
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-muted/40 p-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Total (VAT incl.)</p>
            <p className="font-semibold">{formatMoney(order.totalAmount)} ETB</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Paid</p>
            <p className="font-semibold">{formatMoney(order.paidAmount)} ETB</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Balance due</p>
            <p className="font-semibold">{formatMoney(order.balanceDue)} ETB</p>
          </div>
        </div>

        {order.notes && (
          <p className="mt-3 text-sm text-muted-foreground">Note: {order.notes}</p>
        )}

        {order.voidRecord && (
          <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">
            <p className="font-semibold">Voided by {order.voidRecord.voidedBy.name}</p>
            <p>Reason: {order.voidRecord.reason}</p>
            {order.voidRecord.hadPayments && (
              <p className="mt-1 text-xs">
                Voided after {formatMoney(order.voidRecord.voidedPaidAmount)} ETB had been paid (flagged for refund/adjustment).
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {order.orderStatus === "open" && (
            <Button
              type="button"
              loading={busyAction === "serve"}
              onClick={handleServe}
            >
              Mark as served
            </Button>
          )}
          {order.orderStatus !== "voided" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddItems((v) => !v)}
            >
              {showAddItems ? "Hide add items" : "Add items"}
            </Button>
          )}
          {canVoid && (
            <Button
              type="button"
              variant="danger"
              onClick={() => setShowVoidForm((v) => !v)}
            >
              Void order
            </Button>
          )}
        </div>

        {order.orderStatus !== "voided" && hasActivePayments && role === "cashier" && (
          <p className="mt-3 text-xs text-muted-foreground">
            This order already has payments, so only an owner or admin can void it or reverse unsettled payments.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
          {notice}
        </p>
      )}

      {showAddItems && order.orderStatus !== "voided" && (
        <div className="rounded-xl border border-border bg-card p-4">
          {order.paymentStatus === "paid" && (
            <p className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-xs">
              This order is currently Paid. Adding items will recalculate its payment status to Partial.
            </p>
          )}
          <WaiterOrderForm
            mode="append"
            orderId={order.id}
            onOrderUpdated={(updated) => {
              setShowAddItems(false);
              applyUpdate(updated, "Items added and order total recalculated.");
            }}
          />
        </div>
      )}

      {showVoidForm && canVoid && (
        <form onSubmit={handleVoidOrder} className="space-y-3 rounded-xl border border-destructive/30 bg-card p-4">
          <h2 className="font-semibold">Void order #{order.orderNumber}</h2>
          <Field label="Reason (required)" htmlFor="void-reason">
            <Input
              id="void-reason"
              required
              minLength={3}
              maxLength={300}
              placeholder="e.g. Guest cancelled before kitchen started"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" variant="danger" loading={busyAction === "void"}>
              Confirm void
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowVoidForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Items ({activeItems.length})</h2>
          {!canEditExistingItems && order.orderStatus !== "voided" && (
            <span className="text-xs text-muted-foreground">
              {hasActivePayments
                ? "Locked (order has payments)"
                : "Waiters can only edit before order is served"}
            </span>
          )}
        </div>

        <div className="space-y-2">
          {activeItems.map((item) => {
            const isEditing = editingItemId === item.id;
            return (
              <div key={item.id} className="rounded-lg border border-border bg-background p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {item.quantity} × {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(item.unitPrice)} ETB each
                      {item.note ? ` · ${item.note}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{formatMoney(item.lineTotal)} ETB</span>
                    {canEditExistingItems && !isEditing && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingItemId(item.id);
                          setEditQty(item.quantity);
                          setEditReason("");
                        }}
                      >
                        Edit / Remove
                      </Button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-3 space-y-2 border-t border-border pt-3">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <Field label="New quantity" htmlFor={`qty-${item.id}`}>
                        <Input
                          id={`qty-${item.id}`}
                          type="number"
                          min={1}
                          max={100}
                          value={editQty}
                          onChange={(e) => setEditQty(Math.max(1, Number(e.target.value) || 1))}
                          className="h-10"
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Reason (required)" htmlFor={`reason-${item.id}`}>
                          <Input
                            id={`reason-${item.id}`}
                            maxLength={300}
                            placeholder="e.g. Entered wrong quantity"
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                            className="h-10"
                          />
                        </Field>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        loading={busyAction === `qty-${item.id}`}
                        onClick={() => handleSaveQty(item.id)}
                      >
                        Save quantity
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        loading={busyAction === `rm-${item.id}`}
                        onClick={() => handleRemoveItem(item.id)}
                      >
                        Remove item
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingItemId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {removedItems.length > 0 && (
          <div className="pt-2">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Removed items (audit log)</p>
            <div className="space-y-1">
              {removedItems.map((item) => (
                <p key={item.id} className="text-xs text-muted-foreground line-through">
                  {item.quantity} × {item.name} — removed by {item.removedBy?.name ?? "Staff"} ({item.removalReason})
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {isCashierOrAbove && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold">Payments</h2>

          {order.orderStatus !== "voided" && Number(order.balanceDue) > 0 && (
            <form onSubmit={handleRecordPayment} className="grid gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-2">
              <Field label="Amount (ETB)" htmlFor="pay-amount">
                <Input
                  id="pay-amount"
                  required
                  inputMode="decimal"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="h-10"
                />
              </Field>
              <Field label="Method" htmlFor="pay-method">
                <Select
                  id="pay-method"
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="h-10"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="transfer">Bank transfer</option>
                  <option value="mobile_money">Mobile money</option>
                </Select>
              </Field>
              <Field label="Collected by" htmlFor="pay-collector">
                <Select
                  id="pay-collector"
                  value={payCollector}
                  onChange={(e) => setPayCollector(e.target.value as PaymentCollector)}
                  className="h-10"
                >
                  <option value="waiter">Waiter (owed at end of day)</option>
                  <option value="cashier">Cashier directly</option>
                </Select>
              </Field>
              <Field label="Reference (optional)" htmlFor="pay-ref">
                <Input
                  id="pay-ref"
                  maxLength={120}
                  placeholder="Receipt / transfer code"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="h-10"
                />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" loading={busyAction === "pay"} disabled={busyAction === "pay"}>
                  Record payment
                </Button>
              </div>
            </form>
          )}

          {order.payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {order.payments.map((p) => {
                const isReversing = reversingPaymentId === p.id;
                const canReverse = isOwnerOrAdmin && !p.settlementId && !p.reversedAt;
                return (
                  <div
                    key={p.id}
                    className={`rounded-lg border border-border p-3 text-sm ${p.reversedAt ? "opacity-60" : "bg-background"}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium">
                          {formatMoney(p.amount)} ETB · {p.method.replace("_", " ")} ·{" "}
                          {p.collectedBy === "waiter" ? "Collected by waiter" : "Collected by cashier"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Recorded by {p.recordedBy.name}
                          {p.reference ? ` · Ref: ${p.reference}` : ""}
                          {p.settlementId ? " · Settled" : ""}
                        </p>
                        {p.reversedAt && (
                          <p className="mt-1 text-xs text-danger">
                            Reversed by {p.reversedBy?.name ?? "Admin"}: {p.reversalReason}
                          </p>
                        )}
                      </div>
                      {canReverse && !isReversing && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setReversingPaymentId(p.id);
                            setReverseReason("");
                          }}
                        >
                          Reverse
                        </Button>
                      )}
                    </div>
                    {isReversing && (
                      <div className="mt-3 space-y-2 border-t border-border pt-3">
                        <Field label="Reason for reversal (required)" htmlFor={`rev-${p.id}`}>
                          <Input
                            id={`rev-${p.id}`}
                            maxLength={300}
                            placeholder="e.g. Wrong amount entered"
                            value={reverseReason}
                            onChange={(e) => setReverseReason(e.target.value)}
                            className="h-10"
                          />
                        </Field>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            loading={busyAction === `rev-${p.id}`}
                            onClick={() => handleReversePayment(p.id)}
                          >
                            Confirm reversal
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setReversingPaymentId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
