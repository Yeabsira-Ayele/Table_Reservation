import type { Metadata } from "next";
import { ReservationsView } from "@/components/admin/ReservationsView";

export const metadata: Metadata = { title: "Reservations · Admin" };

export default function ReservationsPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Reservations</h1>
      <ReservationsView />
    </>
  );
}
