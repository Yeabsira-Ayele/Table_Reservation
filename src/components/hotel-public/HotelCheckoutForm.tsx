"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { humanizeApiError } from "@/lib/api";
import { publicHotelApi, type PublicHotelBookingResult, type PublicHotelRoomType } from "@/lib/publicHotelApi";
import { hotelStayHref, hotelStayNights, MAX_PUBLIC_HOTEL_ROOMS, type HotelPublicStay } from "@/lib/hotelPublicUtils";
import { formatHotelMoney } from "@/lib/hotelFormat";
import {
  HotelCapacityWarning,
  HotelErrorNotice,
  HotelPriceSummary,
  HotelRoomQuantity,
  HotelStaySearchForm,
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPageClass,
  hotelPillLinkClass,
} from "./HotelPublicShared";

function capacityFits(roomType: PublicHotelRoomType, stay: HotelPublicStay, roomCount: number) {
  return stay.adults <= roomType.capacity.maxAdults * roomCount &&
    stay.children <= roomType.capacity.maxChildren * roomCount &&
    stay.adults + stay.children <=
      (roomType.capacity.maxAdults + roomType.capacity.maxChildren) * roomCount;
}

export function HotelCheckoutForm({
  roomType,
  initialStay,
}: {
  roomType: PublicHotelRoomType;
  initialStay: HotelPublicStay;
}) {
  const [stay, setStay] = useState(initialStay);
  const [roomCount, setRoomCount] = useState(initialStay.roomCount);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [requests, setRequests] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<PublicHotelBookingResult | null>(null);
  const requestKey = `${attempt}|${stay.checkIn}|${stay.checkOut}|${stay.adults}|${stay.children}`;
  const [availabilityState, setAvailabilityState] = useState<{
    key: string;
    availableCount: number | null;
    error: string | null;
  }>({ key: "", availableCount: null, error: null });
  const availabilityIsCurrent = availabilityState.key === requestKey;
  const availableCount = availabilityIsCurrent ? availabilityState.availableCount : null;
  const availabilityError = availabilityIsCurrent ? availabilityState.error : null;
  const availabilityLoading = !availabilityIsCurrent;
  const nights = hotelStayNights(stay);
  const fits = capacityFits(roomType, stay, roomCount);
  const phoneValid = /^\+?[0-9]{7,15}$/.test(phone.trim());

  useEffect(() => {
    let active = true;
    publicHotelApi.searchAvailability({
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      adults: stay.adults,
      children: stay.children,
    })
      .then((rows) => {
        if (!active) return;
        const found = rows.find((row) => row.id === roomType.id);
        const count = found?.availableCount ?? 0;
        setAvailabilityState({ key: requestKey, availableCount: count, error: null });
        setRoomCount((current) => count ? Math.max(1, Math.min(current, count, MAX_PUBLIC_HOTEL_ROOMS)) : 1);
      })
      .catch((cause: unknown) => {
        if (active) setAvailabilityState({ key: requestKey, availableCount: null, error: humanizeApiError(cause) });
      });
    return () => { active = false; };
  }, [attempt, roomType.id, stay.checkIn, stay.checkOut, stay.adults, stay.children, requestKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError("Enter the lead guest's name.");
      return;
    }
    if (!phoneValid) {
      setFormError("Enter a phone number with 7–15 digits, optionally starting with +.");
      return;
    }
    if (!fits) {
      setFormError("The selected rooms do not have enough capacity for your guests.");
      return;
    }
    if (busy || availabilityLoading || availabilityError || !availableCount || roomCount > availableCount) {
      setFormError(availabilityError ?? "Please check room availability again before booking.");
      return;
    }

    setBusy(true);
    try {
      const result = await publicHotelApi.createBooking({
        roomTypeId: roomType.id,
        roomCount,
        checkInDate: stay.checkIn,
        checkOutDate: stay.checkOut,
        adults: stay.adults,
        children: stay.children,
        customer: { name: name.trim(), phone: phone.trim(), email: email.trim() || null },
        specialRequests: requests.trim() || null,
      });
      setBooking(result);
      setFormError(null);
    } catch (cause) {
      setFormError(humanizeApiError(cause));
      setAttempt((value) => value + 1);
    } finally {
      setBusy(false);
    }
  }

  if (booking) return (
    <div className={`${hotelPageClass} min-h-[65vh] px-4 py-10 sm:px-6 sm:py-14`}>
    <div className={`${hotelCardClass} mx-auto max-w-2xl p-6 sm:p-8`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#caa85b]">Request received</p>
      <h2 className="mt-2 font-serif text-3xl font-semibold">Your stay is <span className="italic text-[#e2b64f]">in progress</span></h2>
      <p className="mt-3 text-sm leading-relaxed text-[#dbcaa7]">Your room request is pending confirmation. Keep this booking reference and the phone number you provided.</p>
      <div className="mt-6 rounded-2xl border border-[#795d32] bg-[#120d0a] p-4">
        <p className="text-sm text-[#dbcaa7]">Booking reference</p>
        <p className="mt-1 font-serif text-2xl font-semibold tracking-wider text-[#f0ce7d]">{booking.bookingReference}</p>
        <p className="mt-3 text-sm">{booking.roomType.name} · {booking.roomCount} {booking.roomCount === 1 ? "room" : "rooms"}</p>
        <p className="mt-1 text-sm text-[#dbcaa7]">{booking.checkInDate} – {booking.checkOutDate}</p>
        <p className="mt-3 font-semibold">{formatHotelMoney(booking.totalAmount)}</p>
        <p className="mt-1 text-sm text-[#dbcaa7]">Status: Pending</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/rooms" className={hotelPillLinkClass}>Explore more rooms</Link>
        <Link href={hotelStayHref("/#menu", stay)} className={hotelOutlineLinkClass}>Dine with us</Link>
      </div>
    </div>
    </div>
  );

  return (
    <div className={hotelPageClass}>
      <div className="mx-auto max-w-6xl px-4 py-8 pb-20 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#caa85b]">Complete your stay</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{roomType.name}</h1>
          </div>
          <Link href={hotelStayHref(`/rooms/${roomType.id}`, { ...stay, roomCount })} className={hotelOutlineLinkClass}>Back to room</Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <form onSubmit={(event) => void submit(event)} className={`${hotelCardClass} space-y-5 p-5 sm:p-7`}>
            <section>
              <h2 className="font-serif text-xl font-semibold">Stay details</h2>
              <p className="mt-1 text-sm text-[#dbcaa7]">No account needed. Your contact details are used for this booking.</p>
              <HotelStaySearchForm key={`${stay.checkIn}-${stay.checkOut}-${stay.adults}-${stay.children}`}
                initialStay={stay} onSearch={(next) => {
                  setStay((current) => ({ ...next, roomCount: current.roomCount }));
                  setFormError(null);
                }} submitLabel="Update stay" />
              <div className="mt-4">
                {availabilityLoading && <LoadingStatus label="Rechecking availability" />}
                {availabilityError && <HotelErrorNotice onRetry={() => setAttempt((value) => value + 1)}>{availabilityError}</HotelErrorNotice>}
                {!availabilityLoading && !availabilityError && availableCount === 0 && <HotelErrorNotice>No rooms of this type are available for the selected dates.</HotelErrorNotice>}
                {!availabilityLoading && !availabilityError && availableCount !== null && availableCount > 0 && <p className="text-sm text-[#dbcaa7]">{availableCount} rooms currently available.</p>}
              </div>
              <div className="mt-4 max-w-xs">
                <HotelRoomQuantity value={roomCount} max={availableCount ?? 1}
                  onChange={setRoomCount} id={`checkout-room-count-${roomType.id}`} />
              </div>
              {!fits && <div className="mt-3"><HotelCapacityWarning adults={stay.adults} childCount={stay.children}
                maxAdults={roomType.capacity.maxAdults} maxChildren={roomType.capacity.maxChildren}
                roomCount={roomCount} /></div>}
            </section>

            <section className="border-t border-[#795d32] pt-5">
              <h2 className="mb-4 font-serif text-xl font-semibold">Lead guest</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="hotel-guest-name">
                  <Input id="hotel-guest-name" required autoComplete="name" maxLength={100} value={name}
                    className="border-[#795d32] bg-[#120d0a] text-[#f6f1e8]"
                    onChange={(event) => setName(event.target.value)} />
                </Field>
                <Field label="Phone" htmlFor="hotel-guest-phone">
                  <Input id="hotel-guest-phone" required type="tel" inputMode="tel" autoComplete="tel"
                    placeholder="+251..." value={phone} aria-invalid={Boolean(phone) && !phoneValid}
                    className="border-[#795d32] bg-[#120d0a] text-[#f6f1e8]"
                    onChange={(event) => setPhone(event.target.value)} />
                </Field>
                <Field label="Email (optional)" htmlFor="hotel-guest-email">
                  <Input id="hotel-guest-email" type="email" autoComplete="email" maxLength={100} value={email}
                    className="border-[#795d32] bg-[#120d0a] text-[#f6f1e8]"
                    onChange={(event) => setEmail(event.target.value)} />
                </Field>
              </div>
            </section>

            <section className="border-t border-[#795d32] pt-5">
              <label htmlFor="hotel-special-requests" className="mb-1.5 block text-sm text-[#dbcaa7]">Special requests (optional)</label>
              <textarea id="hotel-special-requests" rows={4} maxLength={2000} value={requests}
                className="w-full rounded-xl border border-[#795d32] bg-[#120d0a] p-3 text-sm text-[#f6f1e8] placeholder:text-[#9b8665] focus-visible:outline-2 focus-visible:outline-[#e2b64f]"
                placeholder="Share anything that would make your stay more comfortable."
                onChange={(event) => setRequests(event.target.value)} />
            </section>

            {formError && <HotelErrorNotice>{formError}</HotelErrorNotice>}
            <Button type="submit" loading={busy} disabled={busy || availabilityLoading || Boolean(availabilityError) || !availableCount || roomCount > (availableCount ?? 0) || !fits}
              className="h-12 w-full rounded-full bg-[#dbb65f] text-[#120d0a] hover:bg-[#f0ce7d]">
              {busy ? "Sending request" : "Request this stay"}
            </Button>
            <p className="text-center text-xs text-[#dbcaa7]">Your request is pending until the hotel confirms it.</p>
          </form>

          <aside className={`${hotelCardClass} space-y-4 p-5 lg:sticky lg:top-24`}>
            <h2 className="font-serif text-xl font-semibold">Price summary</h2>
            <p className="text-sm text-[#dbcaa7]">{stay.checkIn} – {stay.checkOut}</p>
            <p className="text-sm text-[#dbcaa7]">{stay.adults} adults · {stay.children} children · {roomCount} {roomCount === 1 ? "room" : "rooms"}</p>
            <HotelPriceSummary rate={roomType.basePrice} nights={nights} roomCount={roomCount} />
            <p className="text-xs leading-relaxed text-[#dbcaa7]">Final availability is verified when you submit your request. The total is calculated by the hotel service.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
