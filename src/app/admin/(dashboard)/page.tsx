import type { Metadata } from "next";
import { OverviewView } from "@/components/admin/OverviewView";

export const metadata: Metadata = { title: "Overview · Admin" };

export default function OverviewPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Overview</h1>
      <OverviewView />
    </>
  );
}
