export type OrderStatus = "open" | "served" | "voided";
export type PaymentStatus = "unpaid" | "partial" | "paid";
export type PaymentMethod = "cash" | "card" | "transfer" | "mobile_money";
export type PaymentCollector = "waiter" | "cashier";
export type ShortageStatus = "none" | "open" | "resolved";
export type ShortageResolutionType = "paid_back" | "salary_deduction" | "waived";

export interface OrderTableOption {
  id: string;
  name: string;
  typeKey: string;
  category: string;
  status: string;
}

export interface OrderMenuCategory {
  category_id: number;
  name: string;
}

export interface OrderMenuItem {
  food_id: number;
  name: string;
  description: string | null;
  photo_url: string | null;
  price: string;
  sort_order: number;
  category: OrderMenuCategory;
}

export interface OrderItemRecord {
  id: string;
  foodItemId: number | null;
  name: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
  note: string | null;
  removedAt: string | null;
  removedBy: { id: number; name: string } | null;
  removalReason: string | null;
}

export interface OrderPaymentRecord {
  id: string;
  clientPaymentKey: string;
  amount: string;
  method: PaymentMethod;
  collectedBy: PaymentCollector;
  reference: string | null;
  recordedAt: string;
  recordedBy: { id: number; name: string };
  settlementId: string | null;
  reversedAt: string | null;
  reversedBy: { id: number; name: string } | null;
  reversalReason: string | null;
}

export interface OrderVoidRecord {
  id: string;
  reason: string;
  hadPayments: boolean;
  voidedAmount: string;
  voidedPaidAmount: string;
  voidedAt: string;
  voidedBy: { id: number; name: string };
}

export interface OrderRecord {
  id: string;
  orderNumber: number;
  clientOrderKey: string;
  businessDate: string;
  isCarryover: boolean;
  ageDays: number;
  waiter: { id: number; name: string; email: string; role: string };
  table: { id: string; name: string; typeKey: string } | null;
  bookingGroupId: string | null;
  notes: string | null;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: string;
  paidAmount: string;
  balanceDue: string;
  servedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
  payments: OrderPaymentRecord[];
  voidRecord: OrderVoidRecord | null;
}

export interface WaiterOrdersResponse {
  businessDate: string;
  currentBusinessDate: string;
  orders: OrderRecord[];
}

export interface CashierOrdersResponse {
  businessDate: string;
  currentBusinessDate: string;
  carryoverUnpaidCount: number;
  orders: OrderRecord[];
}

export interface UnpaidOrderSummary {
  id: string;
  orderNumber: number;
  businessDate: string;
  isCarryover: boolean;
  ageDays: number;
  tableName: string | null;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  totalAmount: string;
  paidAmount: string;
  balanceDue: string;
}

export interface WaiterSettlementSummary {
  waiter: { id: number; name: string; email: string; isActive: boolean };
  ordersCount: number;
  unsettledPaymentCount: number;
  unsettledWaiterCollectedAmount: string;
  directToCashierAmount: string;
  voidedCount: number;
  voidedAmount: string;
  unpaidCount: number;
  unpaidTotal: string;
  openShortageBalance: string;
  unpaidOrders: UnpaidOrderSummary[];
}

export interface ShortageResolutionRecord {
  id: string;
  resolutionType: ShortageResolutionType;
  amount: string;
  note: string;
  resolvedBy: { id: number; name: string };
  resolvedAt: string;
}

export interface SettlementRecord {
  id: string;
  businessDate: string;
  waiter: { id: number; name: string; email: string; isActive: boolean };
  settledBy: { id: number; name: string };
  expectedAmount: string;
  submittedAmount: string;
  variance: string;
  shortageStatus: ShortageStatus;
  resolvedAmount: string;
  remainingShortage: string;
  paymentCount: number;
  acknowledgedUnpaidCount: number;
  acknowledgedUnpaidOrderIds: string[];
  note: string | null;
  settledAt: string;
  resolutions: ShortageResolutionRecord[];
}

export interface SettlementsSummaryResponse {
  businessDate: string;
  currentBusinessDate: string;
  waiters: WaiterSettlementSummary[];
  settlements: SettlementRecord[];
  openShortages: SettlementRecord[];
}
