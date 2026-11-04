import type { Metadata } from "next";
import { BookingConfirmation } from "@/components/booking/BookingConfirmation";

export const metadata: Metadata = { title: "Booking confirmed" };

export default function ConfirmationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <BookingConfirmation />
    </div>
  );
}
