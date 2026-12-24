export type ManagedStaffRole = "waiter" | "cashier";

export interface StaffAccount {
  id: number;
  name: string;
  email: string;
  role: ManagedStaffRole;
  isActive: boolean;
  createdAt: string;
}
