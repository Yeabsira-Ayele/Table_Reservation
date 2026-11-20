"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import {
  getBookingConfirmationSnapshot,
  parseBookingConfirmation,
  subscribeToBookingConfirmation,
} from "@/lib/bookingConfirmation";
import { apiDate, apiTime } from "@/lib/apiDateTime";
import { fmtDate, rangeLabel } from "@/lib/bookingTime";
import type { BookingConfirmationData } from "@/lib/bookingConfirmation";

const SERVER_SNAPSHOT = "__booking_confirmation_server__";

export function BookingConfirmation() {
  const serialized = useSyncExternalStore(
    subscribeToBookingConfirmation,
    getBookingConfirmationSnapshot,
    () => SERVER_SNAPSHOT,
  );
  const result = useMemo(() => {
    try {
      return { booking: parseBookingConfirmation(serialized), error: "" };
    } catch (cause) {
      return {
        booking: null,
        error: cause instanceof Error
          ? cause.message
          : "Your booking was submitted, but its confirmation details could not be read from this browser.",
      };
    }
  }, [serialized]);

  if (serialized === SERVER_SNAPSHOT) return <Skeleton className="mt-6 h-80" />;
  if (result.error) {
    return (
      <Card className="mt-6">
        <StateMessage title="Booking submitted" description={result.error}>
          <Link href="/" className={buttonVariants()}>Return to the restaurant</Link>
        </StateMessage>
      </Card>
    );
  }
  if (!result.booking) {
    return (
      <Card className="mt-6">
        <StateMessage title="No booking to show" description="Make a reservation and your confirmation will appear here.">
          <Link href="/book" className={buttonVariants()}>Book a table</Link>
        </StateMessage>
      </Card>
    );
  }

  const booking: BookingConfirmationData = result.booking;
  const date = apiDate(booking.date);
  const from = apiTime(booking.startTime);
  const to = apiTime(booking.endTime);
  return (
    <Card className="mt-6 px-6 py-10 text-center">
      <div aria-hidden className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success text-2xl text-on-status">✓</div>
      <h1 className="font-serif text-2xl font-semibold">You&apos;re booked!</h1>
      <p className="mt-1 text-muted-foreground">Keep your booking reference handy when you arrive.</p>
      <dl className="mx-auto my-6 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left">
        <dt className="text-muted-foreground">Booking ID</dt><dd className="break-all font-medium">{booking.id}</dd>
        {booking.confirmationCode && <><dt className="text-muted-foreground">Confirmation code</dt><dd>{booking.confirmationCode}</dd></>}
        <dt className="text-muted-foreground">Guest</dt><dd>{booking.guestName}</dd>
        <dt className="text-muted-foreground">Date</dt><dd>{fmtDate(date)}</dd>
        <dt className="text-muted-foreground">Time</dt><dd>{rangeLabel(from, to)}</dd>
        <dt className="text-muted-foreground">Party size</dt><dd>{booking.partySize}</dd>
        <dt className="text-muted-foreground">Booked units</dt>
        <dd>{booking.items.map((entry) => entry.item.name).join(", ")}</dd>
      </dl>
      <div className="mx-auto grid max-w-md gap-3 sm:grid-cols-2">
        <Link href="/book" className={buttonVariants({ size: "lg", full: true })}>Book Another Table</Link>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg", full: true })}>Back to Home</Link>
      </div>
    </Card>
  );
}
