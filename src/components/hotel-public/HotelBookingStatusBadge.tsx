import { Badge } from "@/components/ui/badge";
import type { PublicHotelBookingSummary } from "@/lib/publicHotelApi";

type HotelBookingStatus = PublicHotelBookingSummary["status"];

const BOOKING_STATUS: Record<HotelBookingStatus, { label: string; tone: "success" | "danger" | "muted" }> = {
  pending: { label: "Pending", tone: "muted" },
  confirmed: { label: "Confirmed", tone: "success" },
  checked_in: { label: "Checked in", tone: "success" },
  checked_out: { label: "Checked out", tone: "muted" },
  cancelled: { label: "Cancelled", tone: "danger" },
  no_show: { label: "No show", tone: "danger" },
};

export function HotelBookingStatusBadge({ status }: { status: HotelBookingStatus }) {
  const entry = BOOKING_STATUS[status];
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}
