import type { Metadata } from "next";
import { TablesView } from "@/components/admin/TablesView";

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export const metadata: Metadata = { title: "Tables · Admin" };

export default function TablesPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Tables</h1>
      <TablesView />
    </>
  );
}
