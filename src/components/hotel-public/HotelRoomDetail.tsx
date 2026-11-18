"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading";
import { humanizeApiError } from "@/lib/api";
import { formatHotelMoney } from "@/lib/hotelFormat";
import { publicHotelApi, type PublicHotelRoomType } from "@/lib/publicHotelApi";
import { hotelStayHref, hotelStayNights, MAX_PUBLIC_HOTEL_ROOMS, type HotelPublicStay } from "@/lib/hotelPublicUtils";
import {
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPageClass,
  hotelPillLinkClass,
} from "./hotelPublicStyles";
import {
  HotelAmenityList,
  HotelCapacityWarning,
  HotelErrorNotice,
  HotelImageGallery,
  HotelPriceSummary,
  HotelRoomQuantity,
  HotelRoomTypeCard,
  HotelStaySearchForm,
} from "./HotelPublicShared";

function capacityFits(roomType: PublicHotelRoomType, stay: HotelPublicStay, roomCount: number) {
  return stay.adults <= roomType.capacity.maxAdults * roomCount &&
    stay.children <= roomType.capacity.maxChildren * roomCount &&
    stay.adults + stay.children <=
      (roomType.capacity.maxAdults + roomType.capacity.maxChildren) * roomCount;
}

export function HotelRoomDetail({
  roomType,
  suggested,
  initialStay,
}: {
  roomType: PublicHotelRoomType;
  suggested: PublicHotelRoomType[];
  initialStay: HotelPublicStay;
}) {
  const [stay, setStay] = useState(initialStay);
  const [roomCount, setRoomCount] = useState(Math.max(1, initialStay.roomCount));
  const [attempt, setAttempt] = useState(0);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);
  const requestKey = `${attempt}|${stay.checkIn}|${stay.checkOut}|${stay.adults}|${stay.children}`;
  const [availabilityState, setAvailabilityState] = useState<{
    key: string;
    availableCount: number | null;
    error: string | null;
  }>({ key: "", availableCount: null, error: null });
  const availabilityIsCurrent = availabilityState.key === requestKey;
  const availableCount = availabilityIsCurrent ? availabilityState.availableCount : null;
  const error = availabilityIsCurrent ? availabilityState.error : null;
  const loading = !availabilityIsCurrent;
  const nights = hotelStayNights(stay);
  const total = Number(roomType.basePrice) * nights * roomCount;
  const capacityOk = capacityFits(roomType, stay, roomCount);
  const bookingHref = hotelStayHref(`/rooms/${roomType.id}/book`, { ...stay, roomCount });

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
        setRoomCount((current) => Math.max(1, Math.min(current, count || 1, MAX_PUBLIC_HOTEL_ROOMS)));
      })
      .catch((cause: unknown) => {
        if (active) setAvailabilityState({ key: requestKey, availableCount: null, error: humanizeApiError(cause) });
      });
    return () => { active = false; };
  }, [attempt, roomType.id, stay.checkIn, stay.checkOut, stay.adults, stay.children, requestKey]);

  const images = useMemo(() => roomType.images?.length
    ? roomType.images.slice().sort((a, b) => a.sortOrder - b.sortOrder)
    : roomType.coverImage ? [roomType.coverImage] : [], [roomType.coverImage, roomType.images]);

  function bookingControls(isMobile = false) {
    return (
      <>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-hotel-muted">From</p>
            <p className="font-serif text-2xl font-semibold text-hotel-accent">{formatHotelMoney(roomType.basePrice)}</p>
            <p className="text-xs text-hotel-muted">per room, per night</p>
          </div>
          {isMobile && <Button variant="outline" aria-label="Close booking options" className="rounded-full border-hotel-border text-hotel-foreground" onClick={() => setMobileBookingOpen(false)}><X /></Button>}
        </div>
        <HotelStaySearchForm key={`${stay.checkIn}-${stay.checkOut}-${stay.adults}-${stay.children}`}
          initialStay={stay} onSearch={(next) => setStay((current) => ({ ...next, roomCount: current.roomCount }))}
          submitLabel="Check availability" prefix={`hotel-detail-${isMobile ? "mobile" : "desktop"}`} />
        <div className="mt-4">
          {loading && <LoadingStatus label="Checking availability" />}
          {error && <HotelErrorNotice onRetry={() => setAttempt((value) => value + 1)}>{error}</HotelErrorNotice>}
          {!loading && !error && availableCount === 0 && <HotelErrorNotice>No rooms of this type are available for these dates.</HotelErrorNotice>}
          {!loading && !error && availableCount !== null && availableCount > 0 && (
            <p className="text-sm text-hotel-muted">{Math.min(availableCount, MAX_PUBLIC_HOTEL_ROOMS)} rooms left for these dates.</p>
          )}
        </div>
        <div className="mt-4">
          <HotelRoomQuantity value={roomCount} max={availableCount ?? 1}
            onChange={(value) => setRoomCount(value)} id={`detail-room-count-${roomType.id}`} />
        </div>
        {!capacityOk && <div className="mt-3"><HotelCapacityWarning adults={stay.adults} childCount={stay.children}
          maxAdults={roomType.capacity.maxAdults} maxChildren={roomType.capacity.maxChildren} roomCount={roomCount} /></div>}
        <HotelPriceSummary className="mt-4" rate={roomType.basePrice} nights={nights} roomCount={roomCount} />
        <Link href={bookingHref} aria-disabled={loading || Boolean(error) || !availableCount || !capacityOk}
          onClick={(event) => {
            if (loading || error || !availableCount || !capacityOk) event.preventDefault();
            else setMobileBookingOpen(false);
          }}
          className={`${hotelPillLinkClass} mt-4 w-full ${loading || Boolean(error) || !availableCount || !capacityOk ? "pointer-events-none opacity-50" : ""}`}>
          Continue to booking
        </Link>
        <p className="mt-3 text-center text-xs text-hotel-muted">No account needed. Rooms are confirmed when your request is received.</p>
      </>
    );
  }

  return (
    <div className={`${hotelPageClass} pb-24 md:pb-0`}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href={hotelStayHref("/rooms", stay)} className={hotelOutlineLinkClass}>← All rooms</Link>
          <Link href={hotelStayHref("/#menu", stay)} className={`${hotelOutlineLinkClass} min-h-10 px-4`}>Dine with us</Link>
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)] lg:items-start">
          <div>
            <HotelImageGallery roomType={{ ...roomType, images }} />
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-hotel-accent">A considered stay</p>
              <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
                {roomType.name.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="italic font-medium text-hotel-accent">{roomType.name.split(" ").slice(-1)[0]}</span>
              </h1>
              <p className="mt-4 text-sm text-hotel-muted">Up to {roomType.capacity.maxAdults} adults{roomType.capacity.maxChildren ? ` · ${roomType.capacity.maxChildren} children` : ""}</p>
              <div className="mt-5"><HotelAmenityList amenities={roomType.amenities} /></div>
              <div className="mt-6 space-y-4 leading-relaxed text-hotel-foreground">
                {roomType.description
                  ? roomType.description.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
                  : <p>A welcoming room with considered comforts and a peaceful setting for your stay.</p>}
              </div>
            </div>
          </div>
          <aside className={`${hotelCardClass} hidden p-5 lg:sticky lg:top-24 lg:block`}>
            {bookingControls()}
          </aside>
        </div>

        {suggested.length > 0 && <section className="mt-14 border-t border-hotel-border pt-10">
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-semibold">You may also <span className="italic text-hotel-accent">like</span></h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {suggested.slice(0, 3).map((item) => <HotelRoomTypeCard key={item.id} roomType={item} stay={stay} />)}
          </div>
        </section>}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-hotel-border bg-hotel-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block truncate text-xs text-hotel-muted">{roomCount} {roomCount === 1 ? "room" : "rooms"} · {nights} {nights === 1 ? "night" : "nights"}</span>
            <strong className="font-serif text-lg text-hotel-accent">{formatHotelMoney(total)}</strong>
          </div>
          <Button className="min-h-11 shrink-0 rounded-full bg-[#dbb65f] px-5 text-[#120d0a] hover:bg-[#f0ce7d]" onClick={() => setMobileBookingOpen(true)}>Choose stay</Button>
        </div>
      </div>
      {mobileBookingOpen && <div className="fixed inset-0 z-50 flex items-end bg-black/70 lg:hidden" role="presentation" onClick={(event) => {
        if (event.target === event.currentTarget) setMobileBookingOpen(false);
      }}>
        <section role="dialog" aria-modal="true" aria-labelledby="mobile-booking-heading"
          className={`${hotelCardClass} max-h-[92svh] w-full overflow-y-auto rounded-b-none p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]`}>
          <h2 id="mobile-booking-heading" className="sr-only">Booking options for {roomType.name}</h2>
          {bookingControls(true)}
        </section>
      </div>}
    </div>
  );
}
