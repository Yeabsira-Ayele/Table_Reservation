"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { humanizeApiError } from "@/lib/api";
import {
  publicHotelApi,
  type PublicHotelAvailabilityRoomType,
  type PublicHotelRoomType,
} from "@/lib/publicHotelApi";
import { hotelStayNights, type HotelPublicStay } from "@/lib/hotelPublicUtils";
import { hotelPageClass } from "./hotelPublicStyles";
import {
  HotelPublicError,
  HotelRoomTypeCard,
  HotelSectionHeading,
  HotelStaySearchForm,
} from "./HotelPublicShared";

export function HotelSearchResults({
  initialStay,
  initialRoomTypes,
}: {
  initialStay: HotelPublicStay;
  initialRoomTypes: PublicHotelRoomType[] | null;
}) {
  const [stay, setStay] = useState(initialStay);
  const [showEditor, setShowEditor] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${attempt}|${stay.checkIn}|${stay.checkOut}|${stay.adults}|${stay.children}`;
  const [response, setResponse] = useState<{
    key: string;
    roomTypes: PublicHotelRoomType[] | null;
    results: PublicHotelAvailabilityRoomType[] | null;
    error: string | null;
  }>({ key: "", roomTypes: null, results: null, error: null });
  const responseIsCurrent = response.key === requestKey;
  const roomTypes = responseIsCurrent ? response.roomTypes : initialRoomTypes;
  const results = responseIsCurrent ? response.results : null;
  const error = responseIsCurrent ? response.error : null;
  const loading = !responseIsCurrent;

  useEffect(() => {
    let active = true;
    Promise.all([
      attempt === 0 && initialRoomTypes
        ? Promise.resolve(initialRoomTypes)
        : publicHotelApi.getRoomTypes(),
      publicHotelApi.searchAvailability({
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        adults: stay.adults,
        children: stay.children,
      }),
    ])
      .then(([types, available]) => {
        if (!active) return;
        setResponse({ key: requestKey, roomTypes: types, results: available, error: null });
        setCounts((current) => Object.fromEntries(available.map((row) => [
          row.id,
          Math.max(1, Math.min(row.availableCount, current[row.id] ?? stay.roomCount, 5)),
        ])));
      })
      .catch((cause: unknown) => {
        if (active) setResponse({ key: requestKey, roomTypes: null, results: null, error: humanizeApiError(cause) });
      });
    return () => { active = false; };
  }, [attempt, initialRoomTypes, stay.checkIn, stay.checkOut, stay.adults, stay.children, stay.roomCount, requestKey]);

  const typeById = useMemo(() => new Map((roomTypes ?? []).map((roomType) => [roomType.id, roomType])), [roomTypes]);
  const availableRows = useMemo(() => (results ?? [])
    .map((result) => ({ result, roomType: typeById.get(result.id) }))
    .filter((entry): entry is { result: PublicHotelAvailabilityRoomType; roomType: PublicHotelRoomType } => Boolean(entry.roomType))
    .sort((a, b) => Number(a.result.basePrice) - Number(b.result.basePrice)), [results, typeById]);
  const nights = hotelStayNights(stay);

  function applySearch(nextStay: HotelPublicStay) {
    setCounts({});
    setStay(nextStay);
    setShowEditor(false);
  }

  if (error && !results) return <div className={hotelPageClass}><HotelPublicError title="We couldn't check these dates" error={error} onRetry={() => setAttempt((value) => value + 1)} /></div>;

  return (
    <div className={hotelPageClass}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <HotelSectionHeading before="Rooms for your" accent="stay" subtitle="Compare available room types and choose how many rooms you need." />

        <section className="rounded-[24px] border border-hotel-border bg-hotel-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-hotel-muted">Your stay</p>
              <p className="mt-1 font-serif text-lg font-semibold">
                {stay.checkIn} – {stay.checkOut} <span className="font-sans text-sm font-normal text-hotel-muted">· {nights} {nights === 1 ? "night" : "nights"} · {stay.adults} adults · {stay.children} children</span>
              </p>
            </div>
            <Button type="button" variant="outline" className="rounded-full border-hotel-border text-hotel-foreground hover:bg-hotel-border/10"
              onClick={() => setShowEditor((current) => !current)}>{showEditor ? "Close editor" : "Edit search"}</Button>
          </div>
          {showEditor && <div className="mt-5 border-t border-hotel-border pt-5">
            <HotelStaySearchForm key={`${stay.checkIn}-${stay.checkOut}-${stay.adults}-${stay.children}`}
              initialStay={stay} onSearch={applySearch} submitLabel="Update results" />
          </div>}
        </section>

        <div className="mb-5 mt-8 flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="font-serif text-2xl font-semibold">Available room types</h1>
            <p className="mt-1 text-sm text-hotel-muted">{stay.adults + stay.children} {stay.adults + stay.children === 1 ? "guest" : "guests"} · Rates include the full stay.</p>
          </div>
          {!loading && results && <p className="text-sm text-hotel-muted">{availableRows.length} {availableRows.length === 1 ? "option" : "options"}</p>}
        </div>

        {error && <HotelPublicError title="Availability needs refreshing" error={error} onRetry={() => setAttempt((value) => value + 1)} />}
        {loading && <div className="mb-5"><LoadingStatus label="Finding available rooms" /></div>}
        {loading && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((key) => <Skeleton key={key} className="h-[34rem] rounded-[24px] border border-hotel-border bg-hotel-card" />)}</div>}
        {!loading && results?.length === 0 && <div className="rounded-[24px] border border-hotel-border bg-hotel-card px-5 py-12 text-center">
          <h2 className="font-serif text-2xl">No rooms for these dates, try nearby dates</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-hotel-muted">Adjust your dates or guest count to see more options.</p>
          <Button className="mt-5 rounded-full bg-[#dbb65f] text-[#120d0a] hover:bg-[#f0ce7d]" onClick={() => setShowEditor(true)}>Edit search</Button>
        </div>}
        {!loading && results && availableRows.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {availableRows.map(({ result, roomType }) => {
            const count = counts[result.id] ?? 1;
            const max = Math.min(5, result.availableCount);
            return <HotelRoomTypeCard key={result.id} roomType={roomType} stay={stay}
              availability={{ totalPrice: result.totalPrice, availableCount: result.availableCount }}
              roomCount={count} roomCountMax={max}
              onRoomCountChange={(nextCount) => setCounts((current) => ({ ...current, [result.id]: nextCount }))}
              capacityWarning={stay.adults > roomType.capacity.maxAdults * count ||
                stay.children > roomType.capacity.maxChildren * count ||
                stay.adults + stay.children > (roomType.capacity.maxAdults + roomType.capacity.maxChildren) * count} />;
          })}
        </div>}
        {!loading && results && results.length > 0 && availableRows.length === 0 && <div className="rounded-[24px] border border-hotel-border bg-hotel-card p-8 text-center">
          <p className="text-sm text-hotel-muted">Available room details could not be matched. Please refresh and try again.</p>
        </div>}
      </div>
    </div>
  );
}
