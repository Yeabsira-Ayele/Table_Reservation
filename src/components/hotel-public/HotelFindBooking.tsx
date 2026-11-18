"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { HotelBookingStatusBadge } from "@/components/hotel-public/HotelBookingStatusBadge";
import { ApiError, humanizeApiError } from "@/lib/api";
import { fmtDate } from "@/lib/bookingTime";
import { isValidPhoneNumber } from "@/lib/bookingValidation";
import { hotelStayNights } from "@/lib/hotelPublicUtils";
import { formatHotelMoney } from "@/lib/hotelFormat";
import { publicHotelApi, type PublicHotelBookingSummary } from "@/lib/publicHotelApi";
import {
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPageClass,
} from "./hotelPublicStyles";
const NOT_FOUND_MESSAGE = "We couldn't find a booking with those details";

export function HotelFindBooking({ initialReference = "" }: { initialReference?: string }) {
  const [reference, setReference] = useState(initialReference);
  const [phone, setPhone] = useState("");
  const [referenceError, setReferenceError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [result, setResult] = useState<PublicHotelBookingSummary | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const submitLock = useRef(false);
  const cancelLock = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const nights = result ? hotelStayNights({ checkIn: result.checkInDate, checkOut: result.checkOutDate }) : 0;

  function clearLookupState() {
    setResult(null);
    setNotFound(false);
    setLookupError("");
    setCancelError("");
    setCancelOpen(false);
  }

  async function lookup(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (submitLock.current || lookupBusy) return;
    const nextReferenceError = reference.trim().length === 0 || reference.trim().length > 255
      ? "Enter the booking reference from your confirmation."
      : "";
    const nextPhoneError = isValidPhoneNumber(phone)
      ? ""
      : "Use 7–15 digits, with an optional leading +.";
    setReferenceError(nextReferenceError);
    setPhoneError(nextPhoneError);
    if (nextReferenceError || nextPhoneError) return;

    submitLock.current = true;
    setLookupBusy(true);
    setResult(null);
    setNotFound(false);
    setLookupError("");
    try {
      const booking = await publicHotelApi.lookupBooking({
        bookingReference: reference.trim(),
        phone: phone.trim(),
      });
      setResult(booking);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) setNotFound(true);
      else setLookupError(humanizeApiError(cause));
    } finally {
      submitLock.current = false;
      setLookupBusy(false);
    }
  }

  async function cancelBooking() {
    if (!result || !result.canCancel || cancelLock.current || cancelBusy) return;
    cancelLock.current = true;
    setCancelBusy(true);
    setCancelError("");
    try {
      const updated = await publicHotelApi.cancelBooking({
        bookingReference: result.bookingReference,
        phone: phone.trim(),
      });
      setResult(updated);
      setCancelOpen(false);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) {
        setResult(null);
        setNotFound(true);
        setCancelOpen(false);
      } else {
        setCancelError(humanizeApiError(cause));
      }
    } finally {
      cancelLock.current = false;
      setCancelBusy(false);
    }
  }

  return (
    <div className={`${hotelPageClass} min-h-[65vh] px-4 py-8 sm:px-6 sm:py-12`}>
      <div className="mx-auto max-w-2xl">
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-hotel-accent">Your stay</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Find my <span className="italic text-hotel-accent">booking</span></h1>
          <p className="mt-2 text-sm text-hotel-muted">Enter the reference and phone number used when you booked.</p>
        </header>

        <form ref={formRef} onSubmit={(event) => void lookup(event)} noValidate className={`${hotelCardClass} space-y-4 p-5 sm:p-6`}>
          <Field label="Booking reference" htmlFor="hotel-booking-reference" error={referenceError}>
            <Input id="hotel-booking-reference" autoComplete="off" maxLength={255} required value={reference} disabled={lookupBusy || cancelBusy}
              aria-invalid={Boolean(referenceError)} aria-describedby={referenceError ? "hotel-booking-reference-error" : undefined}
              className="border-hotel-border bg-hotel-background text-hotel-foreground"
              onChange={(event) => { setReference(event.target.value); setReferenceError(""); clearLookupState(); }} />
          </Field>
          <Field label="Phone number" htmlFor="hotel-booking-phone" error={phoneError}>
            <Input id="hotel-booking-phone" required type="tel" inputMode="tel" autoComplete="tel"
              placeholder="+251911000000" value={phone} aria-invalid={Boolean(phoneError)} disabled={lookupBusy || cancelBusy}
              aria-describedby={phoneError ? "hotel-booking-phone-error" : undefined}
              className="border-hotel-border bg-hotel-background text-hotel-foreground"
              onChange={(event) => { setPhone(event.target.value); setPhoneError(""); clearLookupState(); }} />
          </Field>
          <Button type="submit" loading={lookupBusy} disabled={lookupBusy}
            className="h-12 w-full rounded-full bg-[#dbb65f] text-[#120d0a] hover:bg-[#f0ce7d]">
            {lookupBusy ? "Looking up booking" : "Find booking"}
          </Button>
        </form>

        {lookupBusy && <div role="status" aria-busy="true" className={`${hotelCardClass} mt-5 space-y-3 p-5`}>
          <div className="h-5 w-40 animate-pulse rounded bg-hotel-border/40" />
          <div className="h-4 w-full animate-pulse rounded bg-hotel-border/30" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-hotel-border/30" />
        </div>}
        {notFound && <p role="status" className="mt-5 rounded-2xl border border-hotel-border bg-hotel-card p-4 text-sm text-hotel-muted">{NOT_FOUND_MESSAGE}</p>}
        {lookupError && <div role="alert" className="mt-5 rounded-2xl border border-hotel-danger/70 bg-hotel-danger/10 p-4 text-sm text-hotel-danger">
          <p>{lookupError}</p>
          <Button type="button" variant="outline" onClick={() => formRef.current?.requestSubmit()}
            className="mt-3 min-h-10 rounded-full border-hotel-danger/70 text-hotel-danger">Try again</Button>
        </div>}

        {result && <section aria-label="Booking details" className={`${hotelCardClass} mt-5 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-hotel-muted">Reference</p>
              <p className="mt-1 break-all font-serif text-xl font-semibold text-hotel-accent">{result.bookingReference}</p>
            </div>
            <HotelBookingStatusBadge status={result.status} />
          </div>
          <dl className="mt-5 grid gap-3 border-t border-hotel-border pt-4 sm:grid-cols-2">
            <div><dt className="text-xs text-hotel-muted">Guest</dt><dd className="mt-1">{result.customer.name}</dd></div>
            <div><dt className="text-xs text-hotel-muted">Stay</dt><dd className="mt-1">{fmtDate(result.checkInDate)} – {fmtDate(result.checkOutDate)}</dd></div>
            <div><dt className="text-xs text-hotel-muted">Length</dt><dd className="mt-1">{nights} {nights === 1 ? "night" : "nights"}</dd></div>
            <div><dt className="text-xs text-hotel-muted">Guests</dt><dd className="mt-1">{result.adults} adults · {result.children} children</dd></div>
          </dl>
          <div className="mt-5 border-t border-hotel-border pt-4">
            <h2 className="font-serif text-lg font-semibold">Rooms</h2>
            <ul className="mt-2 space-y-2">
              {result.rooms.map((room, index) => <li key={`${room.roomType.name}-${index}`} className="flex justify-between gap-3 text-sm">
                <span>{room.roomType.name}</span>
                <span className="shrink-0 text-hotel-muted">{formatHotelMoney(room.nightlyRate)} / night</span>
              </li>)}
            </ul>
            <p className="mt-4 flex justify-between gap-3 border-t border-hotel-border pt-3 font-semibold">
              <span>Total for stay</span><span className="text-hotel-accent">{formatHotelMoney(result.totalAmount)}</span>
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {result.canCancel && <Button type="button" variant="outline" onClick={() => { setCancelError(""); setCancelOpen(true); }}
              className="min-h-11 rounded-full border-hotel-danger/70 text-hotel-danger hover:bg-hotel-danger/10">Cancel booking</Button>}
            <Link href="/rooms" className={`${hotelOutlineLinkClass} min-h-11`}>Explore rooms</Link>
          </div>
        </section>}

        <Dialog open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel this booking?"
          description="This action releases the rooms and cannot be undone."
          className="border-hotel-border bg-hotel-card text-hotel-foreground backdrop:bg-black/70"
          contentClassName="mt-6 space-y-3">
          {cancelError && <p role="alert" className="text-sm text-hotel-danger">{cancelError}</p>}
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" disabled={cancelBusy} onClick={() => setCancelOpen(false)}
              className="min-h-11 rounded-full border-hotel-border text-hotel-foreground">Keep booking</Button>
            <Button type="button" loading={cancelBusy} disabled={cancelBusy} onClick={() => void cancelBooking()}
              className="min-h-11 rounded-full bg-[#8d3328] text-white hover:bg-[#a43c30]">Confirm cancellation</Button>
          </div>
        </Dialog>
      </div>
    </div>
  );
}
