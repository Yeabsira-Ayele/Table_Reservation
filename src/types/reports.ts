export type ReportPreset = "today" | "week" | "month" | "custom";

export interface ReportSummary {
  soldTotal: string;
  collectedTotal: string;
  collectedByWaiter: string;
  collectedByCashier: string;
  unpaidTotal: string;
  voidedTotal: string;
  soldOrdersCount: number;
  servedOrdersCount: number;
  openOrdersCount: number;
  unpaidOrdersCount: number;
  voidedOrdersCount: number;
  removedItemsCount: number;
  removedItemsValue: string;
  openShortagesTotal: string;
}

export interface WaiterReportRow {
  rank: number;
  waiterId: number;
  name: string;
  email: string;
  isActive: boolean;
  servedOrdersCount: number;
  totalOrdersCount: number;
  voidedCount: number;
  itemsSold: number;
  salesValue: string;
  collectedValue: string;
  openShortageBalance: string;
}

export interface CashierReportRow {
  userId: number;
  name: string;
  email: string;
  role: string;
  paymentsCount: number;
  paymentsTotal: string;
  byMethod: {
    cash: string;
    card: string;
    transfer: string;
    mobile_money: string;
  };
  settlementsCompletedCount: number;
  settlementsExpectedTotal: string;
  settlementsSubmittedTotal: string;
}

export interface DishReportRow {
  key: string;
  foodItemId: number | null;
  name: string;
  categoryName: string;
  isDeleted: boolean;
  quantity: number;
  salesValue: string;
}

export interface CategoryReportRow {
  categoryName: string;
  isDeletedBucket: boolean;
  dishCount: number;
  quantity: number;
  salesValue: string;
}

export interface AdminReportsResponse {
  range: {
    preset: ReportPreset;
    from: string;
    to: string;
    cutoffHour: number;
    utcOffsetHours: number;
  };
  categoryNote: string;
  summary: ReportSummary;
  waiters: WaiterReportRow[];
  cashiers: CashierReportRow[];
  food: {
    dishes: DishReportRow[];
    categories: CategoryReportRow[];
    bestSellers: DishReportRow[];
    worstSellers: DishReportRow[];
  };
}
