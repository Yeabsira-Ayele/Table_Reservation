"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { humanizeApiError } from "@/lib/api";
import { createSettlement, formatMoney } from "@/lib/ordersApi";
import type { WaiterSettlementSummary } from "@/types/orders";

export function WaiterSettlementCard({
  summary,
  businessDate,
  onSettled,
}: {
  summary: WaiterSettlementSummary;
  businessDate: string;
  onSettled: () => void;
}) {
  const [submittedAmount, setSubmittedAmount] = useState(
    summary.unsettledWaiterCollectedAmount,
  );
  const [note, setNote] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const hasUnpaid = summary.unpaidOrders.length > 0;
  const canSettle = summary.unsettledPaymentCount > 0;
  const expectedNum = Number(summary.unsettledWaiterCollectedAmount);
  const submittedNum = Number(submittedAmount);
  const previewVariance = Number.isFinite(submittedNum) ? submittedNum - expectedNum : 0;

  async function handleSettle(e: React.FormEvent) {
    e.preventDefault();
    if (hasUnpaid && !acknowledged) {
      setError("Please review and acknowledge this waiter's unpaid/partial orders first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await createSettlement({
        waiterId: summary.waiter.id,
        businessDate,
        submittedAmount: submittedAmount.trim(),
        acknowledgeUnpaidOrders: hasUnpaid ? acknowledged : true,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setNote("");
      setAcknowledged(false);
      onSettled();
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">
            {summary.waiter.name}
            {!summary.waiter.isActive && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">(Inactive)</span>
            )}
          </h3>
          <p className="text-xs text-muted-foreground">{summary.waiter.email}</p>
        </div>
        {Number(summary.openShortageBalance) > 0 && (
          <span className="rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs font-semibold text-danger">
            Open shortage: {formatMoney(summary.openShortageBalance)} ETB
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 p-3 text-sm sm:grid-cols-4">
        <div>
          <p className="text-xs text-muted-foreground">Orders today</p>
          <p className="font-semibold">{summary.ordersCount}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Waiter cash due</p>
          <p className="font-semibold">{formatMoney(summary.unsettledWaiterCollectedAmount)} ETB</p>
          <p className="text-[11px] text-muted-foreground">{summary.unsettledPaymentCount} payment(s)</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Direct to cashier</p>
          <p className="font-semibold">{formatMoney(summary.directToCashierAmount)} ETB</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Voided</p>
          <p className="font-semibold">
            {summary.voidedCount} ({formatMoney(summary.voidedAmount)} ETB)
          </p>
        </div>
      </div>

      {hasUnpaid && (
        <div className="space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="text-sm font-semibold">
            Unpaid & partial orders ({summary.unpaidCount}) — {formatMoney(summary.unpaidTotal)} ETB remaining
          </p>
          <div className="max-h-48 space-y-1.5 overflow-y-auto">
            {summary.unpaidOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-background/80 px-2.5 py-1.5 text-xs"
              >
                <div>
                  <Link
                    href={`/cashier/orders/${order.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    #{order.orderNumber}
                  </Link>{" "}
                  · {order.tableName ?? "Takeaway"} · {order.paymentStatus} · {order.businessDate}
                  {order.isCarryover && (
                    <span className="ml-1 font-semibold text-danger">
                      ({order.ageDays}d old)
                    </span>
                  )}
                </div>
                <span className="font-semibold">{formatMoney(order.balanceDue)} ETB due</span>
              </div>
            ))}
          </div>
          {canSettle && (
            <label className="mt-2 flex cursor-pointer items-start gap-2 text-xs">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
              />
              <span>
                I have reviewed this waiter&apos;s {summary.unpaidCount} unpaid/partial order(s) before confirming settlement.
              </span>
            </label>
          )}
        </div>
      )}

      {canSettle ? (
        <form onSubmit={handleSettle} className="grid gap-3 sm:grid-cols-3">
          <Field label="Submitted amount (ETB)" htmlFor={`sub-${summary.waiter.id}`}>
            <Input
              id={`sub-${summary.waiter.id}`}
              required
              inputMode="decimal"
              value={submittedAmount}
              onChange={(e) => setSubmittedAmount(e.target.value)}
              className="h-10"
            />
          </Field>
          <Field label="Settlement note (optional)" htmlFor={`note-${summary.waiter.id}`}>
            <Input
              id={`note-${summary.waiter.id}`}
              maxLength={500}
              placeholder="Any cash discrepancy note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10"
            />
          </Field>
          <div className="flex flex-col justify-end gap-1">
            {Number.isFinite(previewVariance) && previewVariance !== 0 && (
              <p className={`text-xs font-medium ${previewVariance < 0 ? "text-danger" : "text-emerald-700"}`}>
                {previewVariance < 0
                  ? `Shortage: ${formatMoney(Math.abs(previewVariance))} ETB`
                  : `Overage: ${formatMoney(previewVariance)} ETB`}
              </p>
            )}
            <Button
              type="submit"
              loading={busy}
              disabled={hasUnpaid && !acknowledged}
            >
              Confirm settlement
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger sm:col-span-3">
              {error}
            </p>
          )}
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          No unsettled waiter-collected payments right now.
        </p>
      )}
    </div>
  );
}
