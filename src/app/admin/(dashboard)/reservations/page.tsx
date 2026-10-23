import type { Metadata } from "next";
import { ReservationsView } from "@/components/admin/ReservationsView";

// Behind the sign-in check (AuthGate), so Next cannot verify instant navigation in dev. Opt out.
export const instant = false;

export const metadata: Metadata = { title: "Reservations · Admin" };

export default function ReservationsPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Reservations</h1>
      <ReservationsView />
    </>
  );
}
