"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { StateMessage } from "@/components/ui/state-message";
import { Input } from "@/components/ui/input";
import type { HotelBookingStatus } from "@/lib/hotelApi";
import { isValidHotelDateRange } from "@/lib/hotelFormat";
import { useAdminRole } from "@/components/admin/AuthGate";

export { formatHotelMoney } from "@/lib/hotelFormat";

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

export function HotelRoomStatusBadge({ status }: { status: "AVAILABLE" | "UNAVAILABLE" | "MAINTENANCE" }) {
  const tone = status === "AVAILABLE" ? "success" : status === "MAINTENANCE" ? "danger" : "muted";
  const label = status === "AVAILABLE" ? "Available" : status === "MAINTENANCE" ? "Maintenance" : "Unavailable";
  return <Badge tone={tone}>{label}</Badge>;
}

export function HotelNotice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <p role={error ? "alert" : "status"} className={`rounded-lg p-3 text-sm ${error ? "bg-danger/10 text-danger" : "bg-success/10 text-foreground"}`}>
      {children}
    </p>
  );
}

export function HotelManagerOnly({ children }: { children?: ReactNode }) {
  const role = useAdminRole();
  if (role === "owner" || role === "admin") return <>{children}</>;
  return (
    <StateMessage
      title="Hotel management is restricted"
      description="Only owners and admins can manage room types, amenities, or room pricing. If you should have access, the authentication API must include your role."
    />
  );
}

export function DateRangePicker({
  checkIn,
  checkOut,
  onCheckInChange,
  onCheckOutChange,
  prefix = "stay",
}: {
  checkIn: string;
  checkOut: string;
  onCheckInChange: (value: string) => void;
  onCheckOutChange: (value: string) => void;
  prefix?: string;
}) {
  const invalid = Boolean(checkIn && checkOut && !isValidHotelDateRange(checkIn, checkOut));
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Check-in</span>
        <Input id={`${prefix}-check-in`} type="date" value={checkIn} onChange={(event) => onCheckInChange(event.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Check-out</span>
        <Input id={`${prefix}-check-out`} type="date" min={checkIn || undefined} value={checkOut} onChange={(event) => onCheckOutChange(event.target.value)} aria-invalid={invalid} aria-describedby={invalid ? `${prefix}-date-error` : undefined} />
      </label>
      {invalid && <p id={`${prefix}-date-error`} className="text-sm text-danger sm:col-span-2">Check-out must be after check-in.</p>}
    </div>
  );
}
