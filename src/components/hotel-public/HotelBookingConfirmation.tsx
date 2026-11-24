"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingImage } from "@/components/ui/loading-image";
import { Skeleton } from "@/components/ui/skeleton";
import { fmtDate } from "@/lib/bookingTime";
import {
  getHotelBookingConfirmationSnapshot,
  parseHotelBookingConfirmation,
  subscribeToHotelBookingConfirmation,
} from "@/lib/hotelBookingConfirmation";
import { formatHotelMoney } from "@/lib/hotelFormat";
import { hotelStayNights } from "@/lib/hotelPublicUtils";
import {
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPageClass,
  hotelPillLinkClass,
} from "./hotelPublicStyles";
import {
  HotelBookingStatusBadge,
} from "@/components/hotel-public/HotelBookingStatusBadge";

const SERVER_SNAPSHOT = "__hotel_booking_confirmation_server__";

export function HotelBookingConfirmation() {
  const serialized = useSyncExternalStore(
    subscribeToHotelBookingConfirmation,
    getHotelBookingConfirmationSnapshot,
    () => SERVER_SNAPSHOT,
  );
  const parsed = useMemo(() => {
    try {
      return { confirmation: parseHotelBookingConfirmation(serialized), error: "" };
    } catch (cause) {
      return {
        confirmation: null,
        error: cause instanceof Error
          ? cause.message
          : "Your booking was submitted, but its confirmation details could not be read from this browser.",
      };
    }
  }, [serialized]);
  const [copyMessage, setCopyMessage] = useState("");

  if (serialized === SERVER_SNAPSHOT) {
    return <div className={`${hotelPageClass} px-4 py-10 sm:px-6`}><Skeleton aria-busy="true" className="mx-auto h-96 max-w-2xl rounded-3xl" /></div>;
  }
  if (!parsed.confirmation) {
    return (
      <div className={`${hotelPageClass} px-4 py-10 sm:px-6`}>
        <section className={`${hotelCardClass} mx-auto max-w-2xl p-6 sm:p-8`}>
          <h1 className="font-serif text-2xl font-semibold">No booking confirmation found</h1>
          <p role={parsed.error ? "alert" : "status"} className="mt-2 text-sm text-hotel-muted">
            {parsed.error || "Start a room booking to see its confirmation here."}
          </p>
          <Link href="/rooms" className={`${hotelPillLinkClass} mt-5`}>Explore rooms</Link>
        </section>
      </div>
    );
  }

  const { booking, guestName, guestPhone, guestEmail, roomType, adults, children } = parsed.confirmation;
  const nights = hotelStayNights({ checkIn: booking.checkInDate, checkOut: booking.checkOutDate });
  const referenceHref = `/rooms/find?reference=${encodeURIComponent(booking.bookingReference)}`;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(booking.bookingReference);
      setCopyMessage("Reference copied.");
    } catch {
      setCopyMessage("Copy isn’t available here. Select the reference to copy it.");
    }
  }

  return (
    <div className={`${hotelPageClass} px-4 py-8 pb-12 sm:px-6 sm:py-12`}>
      <section className={`${hotelCardClass} mx-auto max-w-2xl p-5 sm:p-8`}>
        <div className="mb-4 grid size-12 place-items-center rounded-full border border-hotel-border bg-[#dbb65f] text-[#120d0a]">
          <Check aria-hidden="true" className="size-6" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-hotel-accent">Booking confirmed</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
          Your stay is <span className="italic text-hotel-accent">confirmed</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-hotel-muted">
          Save this reference and the phone number you used. You’ll need both to find or manage your booking.
        </p>

        <div className="mt-6 rounded-2xl border border-hotel-border bg-hotel-background p-4 sm:p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-hotel-muted">Booking reference</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <output aria-label="Booking reference" className="select-all break-all font-serif text-2xl font-bold tracking-wider text-hotel-accent sm:text-3xl">
              {booking.bookingReference}
            </output>
            <Button type="button" variant="outline" onClick={() => void copyReference()}
              className="min-h-11 rounded-full border-hotel-border text-hotel-foreground hover:bg-hotel-border/10">
              <Copy aria-hidden="true" /> Copy
            </Button>
          </div>
          {copyMessage && <p role="status" className="mt-2 text-sm text-hotel-muted">{copyMessage}</p>}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-hotel-border">
            {roomType.coverImage?.url
              ? <LoadingImage src={roomType.coverImage.url} alt={roomType.name} fill sizes="(max-width: 640px) 100vw, 8rem" className="object-cover" />
              : <div className="grid size-full place-items-center bg-hotel-soft text-sm text-hotel-muted">Room photo</div>}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold">{roomType.name} · {booking.roomCount} {booking.roomCount === 1 ? "room" : "rooms"}</h2>
              <HotelBookingStatusBadge status={booking.status} />
            </div>
            <p className="text-sm text-hotel-muted">{fmtDate(booking.checkInDate)} – {fmtDate(booking.checkOutDate)} · {nights} {nights === 1 ? "night" : "nights"}</p>
            <p className="text-sm text-hotel-muted">{adults} {adults === 1 ? "adult" : "adults"} · {children} {children === 1 ? "child" : "children"}</p>
            <p className="text-sm text-hotel-muted">{guestName} · {guestPhone}{guestEmail ? ` · ${guestEmail}` : ""}</p>
            <p className="text-sm text-hotel-muted">{formatHotelMoney(booking.rooms[0]?.nightlyRate)} per room per night</p>
            <p className="font-semibold text-hotel-accent">Total for stay: {formatHotelMoney(booking.totalAmount)}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href={referenceHref} className={`${hotelPillLinkClass} w-full`}>View my booking</Link>
          <Link href="/" className={`${hotelOutlineLinkClass} w-full`}>Back to home</Link>
        </div>
      </section>
    </div>
  );
}
