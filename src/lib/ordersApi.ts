import { api } from "./api";
import type {
  CashierOrdersResponse,
  OrderMenuCategory,
  OrderMenuItem,
  OrderRecord,
  OrderTableOption,
  PaymentCollector,
  PaymentMethod,
  SettlementRecord,
  SettlementsSummaryResponse,
  ShortageResolutionType,
  WaiterOrdersResponse,
} from "@/types/orders";

export function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function formatMoney(value: string | number): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "0.00";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function listMenuCategories(): Promise<OrderMenuCategory[]> {
  return api("/food-categories");
}

export function listMenuItems(): Promise<OrderMenuItem[]> {
  return api("/food-items");
}

export function listOrderTables(): Promise<OrderTableOption[]> {
  return api("/orders/tables");
}

export function listMyOrders(params: {
  businessDate?: string;
  includeUnpaid?: boolean;
} = {}): Promise<WaiterOrdersResponse> {
  const q = new URLSearchParams();
  if (params.businessDate) q.set("businessDate", params.businessDate);
  if (params.includeUnpaid) q.set("includeUnpaid", "true");
  const qs = q.toString();
  return api(`/orders/mine${qs ? `?${qs}` : ""}`);
}

export function listCashierOrders(params: {
  businessDate?: string;
  waiterId?: number;
  orderStatus?: string;
  paymentStatus?: string;
  unpaidCarryover?: boolean;
} = {}): Promise<CashierOrdersResponse> {
  const q = new URLSearchParams();
  if (params.businessDate) q.set("businessDate", params.businessDate);
  if (params.waiterId) q.set("waiterId", String(params.waiterId));
  if (params.orderStatus) q.set("orderStatus", params.orderStatus);
  if (params.paymentStatus) q.set("paymentStatus", params.paymentStatus);
  if (params.unpaidCarryover) q.set("unpaidCarryover", "true");
  const qs = q.toString();
  return api(`/orders${qs ? `?${qs}` : ""}`);
}

export function getOrder(id: string): Promise<OrderRecord> {
  return api(`/orders/${encodeURIComponent(id)}`);
}

export function createOrder(input: {
  clientOrderKey: string;
  tableId?: string;
  notes?: string;
  items: Array<{ foodItemId: number; quantity: number; note?: string }>;
}): Promise<OrderRecord> {
  return api("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function addOrderItems(
  orderId: string,
  items: Array<{ foodItemId: number; quantity: number; note?: string }>,
): Promise<OrderRecord> {
  return api(`/orders/${encodeURIComponent(orderId)}/items`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function updateOrderItemQuantity(
  orderId: string,
  itemId: string,
  input: { quantity: number; reason: string },
): Promise<OrderRecord> {
  return api(
    `/orders/${encodeURIComponent(orderId)}/items/${encodeURIComponent(itemId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export function removeOrderItem(
  orderId: string,
  itemId: string,
  reason: string,
): Promise<OrderRecord> {
  return api(
    `/orders/${encodeURIComponent(orderId)}/items/${encodeURIComponent(itemId)}`,
    {
      method: "DELETE",
      body: JSON.stringify({ reason }),
    },
  );
}

export function markOrderServed(orderId: string): Promise<OrderRecord> {
  return api(`/orders/${encodeURIComponent(orderId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ orderStatus: "served" }),
  });
}

export function recordOrderPayment(
  orderId: string,
  input: {
    clientPaymentKey: string;
    amount: string;
    method: PaymentMethod;
    collectedBy: PaymentCollector;
    reference?: string;
  },
): Promise<OrderRecord> {
  return api(`/orders/${encodeURIComponent(orderId)}/payments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function reverseOrderPayment(
  orderId: string,
  paymentId: string,
  reason: string,
): Promise<OrderRecord> {
  return api(
    `/orders/${encodeURIComponent(orderId)}/payments/${encodeURIComponent(paymentId)}/reverse`,
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    },
  );
}

export function voidOrder(orderId: string, reason: string): Promise<OrderRecord> {
  return api(`/orders/${encodeURIComponent(orderId)}/void`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export function getSettlementsSummary(date?: string): Promise<SettlementsSummaryResponse> {
  const qs = date ? `?date=${encodeURIComponent(date)}` : "";
  return api(`/settlements/summary${qs}`);
}

export function createSettlement(input: {
  waiterId: number;
  businessDate?: string;
  submittedAmount: string;
  acknowledgeUnpaidOrders?: boolean;
  note?: string;
}): Promise<SettlementRecord> {
  return api("/settlements", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function resolveShortage(
  settlementId: string,
  input: {
    resolutionType: ShortageResolutionType;
    amount: string;
    note: string;
  },
): Promise<SettlementRecord> {
  return api(`/settlements/${encodeURIComponent(settlementId)}/resolve-shortage`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
