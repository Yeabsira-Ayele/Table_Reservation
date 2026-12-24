import clsx from "clsx";
import type { OrderStatus, PaymentStatus } from "@/types/orders";

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  open: "bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30",
  served: "bg-sky-500/15 text-sky-800 dark:text-sky-200 border-sky-500/30",
  voided: "bg-red-500/15 text-red-800 dark:text-red-200 border-red-500/30",
};

const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  unpaid: "bg-red-500/10 text-red-800 dark:text-red-200 border-red-500/25",
  partial: "bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30",
  paid: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/30",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const label = status === "open" ? "Open" : status === "served" ? "Served" : "Voided";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        ORDER_STATUS_STYLE[status],
      )}
    >
      {label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const label = status === "unpaid" ? "Unpaid" : status === "partial" ? "Partial" : "Paid";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        PAYMENT_STATUS_STYLE[status],
      )}
    >
      {label}
    </span>
  );
}
