import { api } from "./api";
import type { ManagedStaffRole, StaffAccount } from "@/types/staffAccounts";

export function listStaffAccounts(): Promise<StaffAccount[]> {
  return api("/admin/staff-accounts");
}

export function createStaffAccount(input: {
  name: string;
  email: string;
  password: string;
  role: ManagedStaffRole;
}): Promise<StaffAccount> {
  return api("/admin/staff-accounts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function deactivateStaffAccount(id: number): Promise<StaffAccount> {
  return api(`/admin/staff-accounts/${id}/deactivate`, {
    method: "PATCH",
  });
}

export function resetStaffPassword(
  id: number,
  newPassword: string,
): Promise<StaffAccount> {
  return api(`/admin/staff-accounts/${id}/reset-password`, {
    method: "PATCH",
    body: JSON.stringify({ newPassword }),
  });
}
