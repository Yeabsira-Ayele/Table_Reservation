import type { Metadata } from "next";
import { TablesView } from "@/components/admin/TablesView";

export const metadata: Metadata = { title: "Tables · Admin" };

export default function TablesPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Tables</h1>
      <TablesView />
    </>
  );
}
