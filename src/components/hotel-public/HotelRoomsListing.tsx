"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { humanizeApiError } from "@/lib/api";
import {
  publicHotelApi,
  type PublicHotelAvailabilityRoomType,
  type PublicHotelRoomType,
} from "@/lib/publicHotelApi";
import { hotelStayHref, hotelStayNights, type HotelPublicStay } from "@/lib/hotelPublicUtils";
import { hotelOutlineLinkClass, hotelPageClass } from "./hotelPublicStyles";
import {
  HotelPublicError,
  HotelRoomTypeCard,
  HotelStaySearchForm,
} from "./HotelPublicShared";

export function HotelRoomsListing({
  initialStay,
  hasInitialSearch,
  initialRoomTypes,
}: {
  initialStay: HotelPublicStay;
  hasInitialSearch: boolean;
  initialRoomTypes: PublicHotelRoomType[] | null;
}) {
  const [stay, setStay] = useState(initialStay);
  const [hasSearch, setHasSearch] = useState(hasInitialSearch);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState<"low" | "high">("low");
  const [attempt, setAttempt] = useState(0);
  const [roomTypesState, setRoomTypesState] = useState<{
    attempt: number;
    data: PublicHotelRoomType[] | null;
    error: string | null;
  }>({ attempt: initialRoomTypes ? 0 : -1, data: initialRoomTypes, error: null });
  const [availabilityState, setAvailabilityState] = useState<{
    key: string;
    data: PublicHotelAvailabilityRoomType[] | null;
    error: string | null;
  }>({ key: "", data: null, error: null });
  const availabilityKey = JSON.stringify([
    attempt, hasSearch, stay.checkIn, stay.checkOut, stay.adults, stay.children, selectedAmenities,
  ]);
  const roomTypes = roomTypesState.attempt === attempt ? roomTypesState.data : null;
  const typesError = roomTypesState.attempt === attempt ? roomTypesState.error : null;
  const loadingTypes = roomTypesState.attempt !== attempt;
  const availability = availabilityState.key === availabilityKey ? availabilityState.data : null;
  const availabilityError = availabilityState.key === availabilityKey ? availabilityState.error : null;
  const loadingAvailability = hasSearch && availabilityState.key !== availabilityKey;

  useEffect(() => {
    if (attempt === 0 && initialRoomTypes) return;
    let active = true;
    publicHotelApi.getRoomTypes()
      .then((rows) => { if (active) setRoomTypesState({ attempt, data: rows, error: null }); })
      .catch((cause: unknown) => { if (active) setRoomTypesState({ attempt, data: null, error: humanizeApiError(cause) }); });
    return () => { active = false; };
  }, [attempt, initialRoomTypes]);

  useEffect(() => {
    if (!hasSearch) return;
    let active = true;
    publicHotelApi.searchAvailability({
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      adults: stay.adults,
      children: stay.children,
      amenityIds: selectedAmenities.length ? selectedAmenities : undefined,
    })
      .then((rows) => { if (active) setAvailabilityState({ key: availabilityKey, data: rows, error: null }); })
      .catch((cause: unknown) => { if (active) setAvailabilityState({ key: availabilityKey, data: null, error: humanizeApiError(cause) }); });
    return () => { active = false; };
  }, [attempt, hasSearch, selectedAmenities, stay.checkIn, stay.checkOut, stay.adults, stay.children, availabilityKey]);

  const allAmenities = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    (roomTypes ?? []).forEach((roomType) => roomType.amenities.forEach((amenity) => map.set(amenity.id, amenity)));
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [roomTypes]);

  const filteredRoomTypes = useMemo(() => {
    const rows = (roomTypes ?? []).filter((roomType) =>
      selectedAmenities.every((id) => roomType.amenities.some((amenity) => amenity.id === id)),
    );
    return rows.sort((a, b) => sort === "low"
      ? Number(a.basePrice) - Number(b.basePrice)
      : Number(b.basePrice) - Number(a.basePrice));
  }, [roomTypes, selectedAmenities, sort]);

  const availabilityById = useMemo(
    () => new Map((availability ?? []).map((row) => [row.id, row])),
    [availability],
  );
  const nights = hotelStayNights(stay);

  if (typesError && !roomTypes) return <div className={hotelPageClass}><HotelPublicError title="Rooms are unavailable right now" error={typesError} onRetry={() => setAttempt((value) => value + 1)} /></div>;

  return (
    <div className={hotelPageClass}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-hotel-accent">The hotel</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Find your <span className="italic font-medium text-hotel-accent">room</span></h1>
          </div>
          <Link href={hotelStayHref("/#menu", stay)} className={`${hotelOutlineLinkClass} min-h-10 px-4`}>Dine with us <ArrowRight className="ml-1 size-4" /></Link>
        </div>

        <section id="hotel-search" aria-label="Search room dates" className="rounded-[24px] border border-hotel-border bg-hotel-card p-4 sm:p-6">
          <HotelStaySearchForm key={`${stay.checkIn}-${stay.checkOut}-${stay.adults}-${stay.children}`}
            initialStay={stay} onSearch={(nextStay) => { setStay(nextStay); setHasSearch(true); }}
            submitLabel={hasSearch ? "Update search" : "Check availability"} />
        </section>

        {hasSearch && <div className="mt-5">
          {availabilityError && <HotelPublicError title="Availability could not be checked" error={availabilityError} onRetry={() => setAttempt((value) => value + 1)} />}
          {loadingAvailability && <div className="py-4"><LoadingStatus label="Checking room availability" /></div>}
        </div>}

        <div className="mt-8 grid gap-5 lg:grid-cols-[15rem_1fr]">
          <aside className="h-fit rounded-[24px] border border-hotel-border bg-hotel-card p-4">
            <h2 className="font-serif text-xl font-semibold">Refine your stay</h2>
            <label htmlFor="hotel-price-sort" className="mb-1.5 mt-5 block text-sm text-hotel-muted">Sort by price</label>
            <select id="hotel-price-sort" value={sort} onChange={(event) => setSort(event.target.value as "low" | "high")}
              className="h-11 w-full rounded-xl border border-hotel-border bg-hotel-background px-3 text-sm text-hotel-foreground">
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
            <fieldset className="mt-6">
              <legend className="text-sm font-medium">Amenities</legend>
              <div className="mt-3 space-y-3">
                {allAmenities.map((amenity) => <label key={amenity.id} className="flex items-center gap-2 text-sm text-hotel-muted">
                  <input type="checkbox" checked={selectedAmenities.includes(amenity.id)}
                    onChange={(event) => setSelectedAmenities((current) => event.target.checked
                      ? [...current, amenity.id]
                      : current.filter((id) => id !== amenity.id))}
                    className="size-4 accent-[#dbb65f]" />
                  {amenity.name}
                </label>)}
                {!allAmenities.length && <p className="text-sm text-hotel-muted">No amenity filters available.</p>}
              </div>
            </fieldset>
          </aside>

          <section aria-label="Room types">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">{hasSearch ? "Available rooms" : "All rooms"}</h2>
                {hasSearch && <p className="mt-1 text-sm text-hotel-muted">{nights} {nights === 1 ? "night" : "nights"} · {stay.adults} adults · {stay.children} children</p>}
              </div>
              {!loadingTypes && roomTypes && <span className="text-sm text-hotel-muted">{filteredRoomTypes.length} room types</span>}
            </div>
            {loadingTypes && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((key) => <Skeleton key={key} className="h-[28rem] rounded-[24px] border border-hotel-border bg-hotel-card" />)}</div>}
            {!loadingTypes && filteredRoomTypes.length === 0 && <div className="rounded-[24px] border border-hotel-border bg-hotel-card p-8 text-center">
              <h3 className="font-serif text-xl">No rooms match those filters</h3>
              <p className="mt-2 text-sm text-hotel-muted">Try clearing an amenity filter or adjusting your dates.</p>
            </div>}
            {!loadingTypes && filteredRoomTypes.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredRoomTypes.map((roomType) => {
                const available = availabilityById.get(roomType.id);
                const availabilityDetails = hasSearch && availability && !availabilityError
                  ? { totalPrice: available?.totalPrice ?? (Number(roomType.basePrice) * nights).toFixed(2), availableCount: available?.availableCount ?? 0 }
                  : undefined;
                return <HotelRoomTypeCard key={roomType.id} roomType={roomType} stay={stay}
                  availability={availabilityDetails} checkingAvailability={hasSearch && loadingAvailability}
                  disableBooking={hasSearch && Boolean(availabilityError)} />;
              })}
            </div>}
            {typesError && roomTypes && <p role="status" className="mt-4 text-sm text-hotel-danger">Some room information could not be refreshed: {typesError}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
