import type { Metadata } from "next";
import { PrivilegedAdminGate } from "@/components/admin/PrivilegedAdminGate";
import { StaffAccountsView } from "@/components/admin/StaffAccountsView";

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Waiter & cashier staff · Admin" };

export default function AdminStaffPage() {
  return (
    <PrivilegedAdminGate description="Only owners and admins can manage waiter and cashier accounts.">
      <StaffAccountsView />
    </PrivilegedAdminGate>
  );
}
