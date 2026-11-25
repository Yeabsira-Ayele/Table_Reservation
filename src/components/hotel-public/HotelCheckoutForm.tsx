"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { LoadingImage } from "@/components/ui/loading-image";
import { ApiError, humanizeApiError } from "@/lib/api";
import { fmtDate } from "@/lib/bookingTime";
import { isValidEmail, isValidPhoneNumber } from "@/lib/bookingValidation";
import { saveHotelBookingConfirmation } from "@/lib/hotelBookingConfirmation";
import { formatHotelMoney } from "@/lib/hotelFormat";
import { isPublicHotelBookingResult, publicHotelApi, type PublicHotelBookingResult, type PublicHotelRoomType } from "@/lib/publicHotelApi";
import { hotelStayHref, hotelStayNights, MAX_PUBLIC_HOTEL_ROOMS, type HotelPublicStay } from "@/lib/hotelPublicUtils";
import {
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPageClass,
  hotelPillLinkClass,
} from "./hotelPublicStyles";
import {
  HotelCapacityWarning,
  HotelErrorNotice,
  HotelPriceSummary,
  HotelRoomQuantity,
  HotelStaySearchForm,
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
  const formRef = useRef<HTMLFormElement>(null);
  const submitLock = useRef(false);
  const [stay, setStay] = useState(initialStay);
  const [roomCount, setRoomCount] = useState(initialStay.roomCount);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [requests, setRequests] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"name" | "phone" | "email" | "requests", string>>>({});
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<PublicHotelBookingResult | null>(null);
  const [networkError, setNetworkError] = useState(false);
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
  const phoneValid = isValidPhoneNumber(phone);
  const roomImage = roomType.images?.slice()
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .find((image) => Boolean(image.url.trim())) ?? roomType.coverImage;
  const [failedRoomImageUrl, setFailedRoomImageUrl] = useState<string | null>(null);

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

  function updateField(field: "name" | "phone" | "email" | "requests", value: string) {
    if (field === "name") setName(value);
    if (field === "phone") setPhone(value);
    if (field === "email") setEmail(value);
    if (field === "requests") setRequests(value);
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
    setNetworkError(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || busy) return;
    setFormError(null);
    setNetworkError(false);
    const errors: typeof fieldErrors = {};
    if (!name.trim() || name.trim().length > 100) errors.name = "Enter a full name up to 100 characters.";
    if (!phoneValid) errors.phone = "Use 7–15 digits, with an optional leading +.";
    if (email.trim() && (email.length > 100 || !isValidEmail(email))) errors.email = "Enter a valid email address up to 100 characters.";
    if (requests.length > 2000) errors.requests = "Special requests must be 2,000 characters or fewer.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    if (!fits) {
      setFormError("The selected rooms do not have enough capacity for your guests.");
      return;
    }
    if (busy || availabilityLoading || availabilityError || !availableCount || roomCount > availableCount) {
      setFormError(availabilityError ?? "Please check room availability again before booking.");
      return;
    }

    submitLock.current = true;
    setBusy(true);
    try {
      const response = await publicHotelApi.createBooking({
        roomTypeId: roomType.id,
        roomCount,
        checkInDate: stay.checkIn,
        checkOutDate: stay.checkOut,
        adults: stay.adults,
        children: stay.children,
        customer: { name: name.trim(), phone: phone.trim(), email: email.trim() || null },
        specialRequests: requests.trim() || null,
      });
      if (!isPublicHotelBookingResult(response)) {
        setFormError("The booking could not be verified as confirmed. Please contact the hotel before trying again.");
        return;
      }
      const result = response;
      setBooking(result);
      try {
        saveHotelBookingConfirmation({
          booking: result,
          adults: result.adults,
          children: result.children,
          guestName: result.customer.name,
          guestPhone: result.customer.phone,
          guestEmail: result.customer.email,
          roomType: {
            id: roomType.id,
            name: roomType.name,
            basePrice: roomType.basePrice,
            coverImage: roomType.coverImage,
          },
        });
      } catch {
        setFormError("Your booking is confirmed, but this browser could not save it for later. Keep the reference and phone number shown below.");
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setFormError("Sorry, this room was just booked. Please choose another.");
        setAttempt((value) => value + 1);
      } else {
        setFormError(humanizeApiError(cause));
        setNetworkError(cause instanceof ApiError && cause.status === 0);
      }
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  if (booking) return (
    <div className={`${hotelPageClass} min-h-[65vh] px-4 py-10 sm:px-6 sm:py-14`}>
      <div className={`${hotelCardClass} mx-auto max-w-2xl p-6 sm:p-8`}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-hotel-accent">Booking confirmed</p>
        <h2 className="mt-2 font-serif text-3xl font-semibold">Your stay is <span className="italic text-hotel-accent">confirmed</span></h2>
        <p className="mt-3 text-sm leading-relaxed text-hotel-muted">{formError}</p>
        <p className="mt-4 text-sm text-hotel-muted">
          {booking.roomType.name} · {booking.roomCount} {booking.roomCount === 1 ? "room" : "rooms"} · {fmtDate(booking.checkInDate)} – {fmtDate(booking.checkOutDate)}
        </p>
        <p className="mt-2 text-sm text-hotel-muted">
          {booking.adults} {booking.adults === 1 ? "adult" : "adults"} · {booking.children} {booking.children === 1 ? "child" : "children"} · {booking.customer.name} · {booking.customer.phone}
        </p>
        {booking.customer.email && <p className="mt-2 text-sm text-hotel-muted">{booking.customer.email}</p>}
        <p className="mt-2 text-sm text-hotel-muted">
          {formatHotelMoney(booking.rooms[0]?.nightlyRate)} per room per night · Total {formatHotelMoney(booking.totalAmount)}
        </p>
        <div className="mt-6 rounded-2xl border border-hotel-border bg-hotel-background p-4">
          <p className="text-sm text-hotel-muted">Booking reference</p>
          <output aria-label="Booking reference" className="mt-1 block select-all break-all font-serif text-2xl font-semibold tracking-wider text-hotel-accent">{booking.bookingReference}</output>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/rooms/find?reference=${encodeURIComponent(booking.bookingReference)}`} className={hotelPillLinkClass}>View my booking</Link>
          <Link href="/" className={hotelOutlineLinkClass}>Back to home</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className={hotelPageClass}>
      <div className="mx-auto max-w-6xl px-4 py-8 pb-20 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-hotel-accent">Complete your stay</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{roomType.name}</h1>
          </div>
          <Link href={hotelStayHref(`/rooms/${roomType.id}`, { ...stay, roomCount })} className={hotelOutlineLinkClass}>Back to room</Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className={`${hotelCardClass} order-2 space-y-5 p-5 sm:p-7 lg:order-1`}>
            <section>
              <h2 className="font-serif text-xl font-semibold">Stay details</h2>
              <p className="mt-1 text-sm text-hotel-muted">No account needed. Your contact details are used for this booking.</p>
              <HotelStaySearchForm key={`${stay.checkIn}-${stay.checkOut}-${stay.adults}-${stay.children}`}
                initialStay={stay} onSearch={(next) => {
                  setStay((current) => ({ ...next, roomCount: current.roomCount }));
                  setFormError(null);
                }} submitLabel="Update stay" />
              <div className="mt-4">
                {availabilityLoading && <LoadingStatus label="Rechecking availability" />}
                {availabilityError && <HotelErrorNotice onRetry={() => setAttempt((value) => value + 1)}>{availabilityError}</HotelErrorNotice>}
                {!availabilityLoading && !availabilityError && availableCount === 0 && <HotelErrorNotice>No rooms of this type are available for the selected dates.</HotelErrorNotice>}
                {!availabilityLoading && !availabilityError && availableCount !== null && availableCount > 0 && <p className="text-sm text-hotel-muted">{availableCount} rooms currently available.</p>}
              </div>
              <div className="mt-4 max-w-xs">
                <HotelRoomQuantity value={roomCount} max={availableCount ?? 1}
                  onChange={setRoomCount} id={`checkout-room-count-${roomType.id}`} />
              </div>
              {!fits && <div className="mt-3"><HotelCapacityWarning adults={stay.adults} childCount={stay.children}
                maxAdults={roomType.capacity.maxAdults} maxChildren={roomType.capacity.maxChildren}
                roomCount={roomCount} /></div>}
            </section>

            <form ref={formRef} onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
            <section className="border-t border-hotel-border pt-5">
              <h2 className="mb-4 font-serif text-xl font-semibold">Lead guest</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="hotel-guest-name" error={fieldErrors.name}>
                  <Input id="hotel-guest-name" required autoComplete="name" maxLength={100} value={name}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="border-hotel-border bg-hotel-background text-hotel-foreground"
                    onChange={(event) => updateField("name", event.target.value)} />
                </Field>
                <Field label="Phone" htmlFor="hotel-guest-phone" error={fieldErrors.phone}>
                  <Input id="hotel-guest-phone" required type="tel" inputMode="tel" autoComplete="tel"
                    placeholder="+251911000000" value={phone} aria-invalid={Boolean(fieldErrors.phone)}
                    className="border-hotel-border bg-hotel-background text-hotel-foreground"
                    onChange={(event) => updateField("phone", event.target.value)} />
                </Field>
                <Field label="Email (optional)" htmlFor="hotel-guest-email" error={fieldErrors.email}>
                  <Input id="hotel-guest-email" type="email" autoComplete="email" maxLength={100} value={email} aria-invalid={Boolean(fieldErrors.email)}
                    className="border-hotel-border bg-hotel-background text-hotel-foreground"
                    onChange={(event) => updateField("email", event.target.value)} />
                </Field>
              </div>
            </section>

            <section className="border-t border-hotel-border pt-5">
              <Field label="Special requests (optional)" htmlFor="hotel-special-requests" error={fieldErrors.requests}>
                <textarea id="hotel-special-requests" rows={4} maxLength={2000} value={requests} aria-invalid={Boolean(fieldErrors.requests)}
                  className="w-full rounded-xl border border-hotel-border bg-hotel-background p-3 text-sm text-hotel-foreground placeholder:text-hotel-muted focus-visible:outline-2 focus-visible:outline-hotel-accent"
                  placeholder="Share anything that would make your stay more comfortable."
                  onChange={(event) => updateField("requests", event.target.value)} />
              </Field>
            </section>

            {formError && <div>
              <HotelErrorNotice>{formError}</HotelErrorNotice>
              {networkError && <Button type="button" variant="outline" onClick={() => formRef.current?.requestSubmit()}
                className="mt-3 min-h-10 rounded-full border-hotel-border text-hotel-foreground">Retry booking</Button>}
              {formError.startsWith("Sorry, this room was just booked") &&
                <Link href={hotelStayHref(`/rooms/${roomType.id}`, { ...stay, roomCount })}
                  className={`${hotelOutlineLinkClass} mt-3 min-h-10`}>Choose another room</Link>}
            </div>}
            <Button type="submit" loading={busy} disabled={busy || availabilityLoading || Boolean(availabilityError) || !availableCount || roomCount > (availableCount ?? 0) || !fits}
              className="h-12 w-full rounded-full bg-[#dbb65f] text-[#120d0a] hover:bg-[#f0ce7d]">
              {busy ? "Booking your stay" : "Book this stay"}
            </Button>
            </form>
            <p className="pt-1 text-center text-xs leading-relaxed text-hotel-muted">
              Availability is checked when you book. If rooms are available, your stay is confirmed immediately. Confirmed stays can be cancelled more than 48 hours before check-in.
            </p>
          </div>

          <aside className={`${hotelCardClass} order-1 space-y-4 p-5 lg:sticky lg:top-24 lg:order-2`}>
            <h2 className="font-serif text-xl font-semibold">Stay summary</h2>
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-hotel-border">
              {roomImage?.url && roomImage.url.trim() && failedRoomImageUrl !== roomImage.url
                ? <LoadingImage src={roomImage.url} alt={roomType.name} fill sizes="(max-width: 1024px) 100vw, 20rem" className="object-cover"
                    onError={() => setFailedRoomImageUrl(roomImage.url)} />
                : <div className="grid size-full place-items-center bg-hotel-soft text-sm text-hotel-muted">Room photo</div>}
            </div>
            <div className="flex items-start justify-between gap-3">
              <div><h3 className="font-serif text-lg font-semibold">{roomType.name}</h3>
                <p className="text-sm text-hotel-muted">{roomCount} {roomCount === 1 ? "room" : "rooms"}</p></div>
              <p className="text-right text-sm text-hotel-accent">{formatHotelMoney(roomType.basePrice)}<span className="block text-xs text-hotel-muted">per room / night</span></p>
            </div>
            <p className="text-sm text-hotel-muted">{fmtDate(stay.checkIn)} – {fmtDate(stay.checkOut)} · {nights} {nights === 1 ? "night" : "nights"}</p>
            <p className="text-sm text-hotel-muted">{stay.adults} adults · {stay.children} children</p>
            <HotelPriceSummary rate={roomType.basePrice} nights={nights} roomCount={roomCount} />
            <p className="text-xs leading-relaxed text-hotel-muted">Availability is rechecked when you submit. Final rates and total are confirmed by the hotel service.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
