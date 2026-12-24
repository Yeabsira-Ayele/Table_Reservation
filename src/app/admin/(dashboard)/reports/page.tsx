import type { Metadata } from "next";
import { PrivilegedAdminGate } from "@/components/admin/PrivilegedAdminGate";
import { ReportsView } from "@/components/admin/ReportsView";

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;
export const metadata: Metadata = { title: "Reports · Admin" };

export default function AdminReportsPage() {
  return (
    <PrivilegedAdminGate description="Only owners and admins can view reports.">
      <ReportsView />
    </PrivilegedAdminGate>
  );
}
