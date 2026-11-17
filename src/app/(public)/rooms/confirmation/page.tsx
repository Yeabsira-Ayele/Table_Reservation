import type { Metadata } from "next";
import { HotelBookingConfirmation } from "@/components/hotel-public/HotelBookingConfirmation";

export const metadata: Metadata = {
  title: "Booking confirmation",
  description: "Your hotel booking request details and reference.",
  robots: { index: false, follow: false },
};

export default function HotelBookingConfirmationPage() {
  return <HotelBookingConfirmation />;
}
