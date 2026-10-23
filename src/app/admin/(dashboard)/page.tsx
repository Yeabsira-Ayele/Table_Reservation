import type { Metadata } from "next";
import { OverviewView } from "@/components/admin/OverviewView";

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export const metadata: Metadata = { title: "Overview · Admin" };

export default function OverviewPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Overview</h1>
      <OverviewView />
    </>
  );
}
