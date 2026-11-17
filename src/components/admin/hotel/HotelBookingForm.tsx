"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { ApiError, humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelGuest, type HotelReservation, type HotelRoom, type HotelRoomType } from "@/lib/hotelApi";
import { isValidHotelDateRange } from "@/lib/hotelFormat";
import { DateRangePicker, formatHotelMoney, HotelNotice } from "./HotelShared";
import { HotelRoomPicker } from "./HotelRoomPicker";

function nightsBetween(checkIn: string, checkOut: string) {
  if (!isValidHotelDateRange(checkIn, checkOut)) return 0;
  return (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000;
}

export function HotelBookingForm({
  booking,
  onSaved,
  onCancel,
}: {
  booking?: HotelReservation;
  onSaved: (booking: HotelReservation) => void;
  onCancel: () => void;
}) {
  const isEdit = Boolean(booking);
  const originalRoomIds = useMemo(() => booking?.rooms.map(({ roomId }) => roomId) ?? [], [booking]);
  const [step, setStep] = useState(1);
  const [guestPhone, setGuestPhone] = useState(booking?.customer.phone ?? "");
  const [guestName, setGuestName] = useState(booking?.customer.name ?? "");
  const [guestEmail, setGuestEmail] = useState(booking?.customer.email ?? "");
  const [guestMatches, setGuestMatches] = useState<HotelGuest[]>([]);
  const [guestSearchDone, setGuestSearchDone] = useState(isEdit);
  const [selectedGuest, setSelectedGuest] = useState<HotelGuest | null>(null);
  const [checkIn, setCheckIn] = useState(booking?.checkInDate.slice(0, 10) ?? "");
  const [checkOut, setCheckOut] = useState(booking?.checkOutDate.slice(0, 10) ?? "");
  const [adults, setAdults] = useState(booking?.adults ?? 1);
  const [children, setChildren] = useState(booking?.children ?? 0);
  const [requests, setRequests] = useState(booking?.specialRequests ?? "");
  const [selectedRoomIds, setSelectedRoomIds] = useState(originalRoomIds);
  const [availableRooms, setAvailableRooms] = useState<HotelRoom[]>([]);
  const [roomTypes, setRoomTypes] = useState<HotelRoomType[]>([]);
  const [findingRooms, setFindingRooms] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadingTypes, setLoadingTypes] = useState(true);

  useEffect(() => {
    let active = true;
    hotelApi.getRoomTypes().then((rows) => {
      if (active) setRoomTypes(rows);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)))
      .finally(() => active && setLoadingTypes(false));
    return () => { active = false; };
  }, []);

  const currentRooms = useMemo<HotelRoom[]>(() => (booking?.rooms ?? []).map(({ roomId, room }) => ({
    id: roomId,
    roomNumber: room.roomNumber,
    floor: room.floor ?? null,
    status: "AVAILABLE",
    roomTypeId: room.roomType.id ?? "",
    roomType: { id: room.roomType.id ?? "", name: room.roomType.name },
  })), [booking]);

  const pickerRooms = useMemo(() => {
    const merged = new Map(availableRooms.map((room) => [room.id, room]));
    currentRooms.forEach((room) => {
      const currentType = roomTypes.find(({ id }) => id === room.roomTypeId);
      merged.set(room.id, {
        ...room,
        roomType: { ...room.roomType, basePrice: currentType?.basePrice },
      });
    });
    return [...merged.values()].filter((room) => {
      if (availableRooms.some(({ id }) => id === room.id)) return true;
      return originalRoomIds.includes(room.id);
    });
  }, [availableRooms, currentRooms, originalRoomIds, roomTypes]);

  const selectedRooms = pickerRooms.filter((room) => selectedRoomIds.includes(room.id));
  const capacity = selectedRooms.reduce((sum, room) => ({
    adults: sum.adults + (room.roomType.maxAdults ?? roomTypes.find(({ id }) => id === room.roomTypeId)?.maxAdults ?? 0),
    children: sum.children + (room.roomType.maxChildren ?? roomTypes.find(({ id }) => id === room.roomTypeId)?.maxChildren ?? 0),
  }), { adults: 0, children: 0 });
  const capacityError = selectedRoomIds.length > 0 &&
    (adults > capacity.adults || children > capacity.children || adults + children > capacity.adults + capacity.children);
  const nights = nightsBetween(checkIn, checkOut);
  const total = selectedRooms.reduce((sum, room) => {
    const existingRate = booking?.rooms.find(({ roomId }) => roomId === room.id)?.nightlyRate;
    const rate = room.roomType.basePrice ?? roomTypes.find(({ id }) => id === room.roomTypeId)?.basePrice ?? existingRate ?? "0";
    return sum + Number(rate);
  }, 0) * nights;

  async function searchGuestByPhone() {
    const query = guestPhone.trim();
    if (!query) {
      setError("Enter a phone number to search.");
      return;
    }
    setError(null);
    setNotice(null);
    setSelectedGuest(null);
    try {
      const matches: HotelGuest[] = [];
      let skip = 0;
      let page: HotelGuest[];
      do {
        page = await hotelApi.getGuests({ search: query, skip, take: 100 });
        matches.push(...page.filter(({ phone }) => phone === query));
        skip += page.length;
      } while (!matches.length && page.length === 100);
      setGuestMatches(matches);
      setGuestSearchDone(true);
      if (!matches.length) {
        setNotice("No guest found with that exact phone number. Enter their details to create a guest.");
      }
    } catch (cause) {
      setError(humanizeApiError(cause));
    }
  }

  function chooseGuest(guest: HotelGuest) {
    setSelectedGuest(guest);
    setGuestPhone(guest.phone);
    setGuestName(guest.name);
    setGuestEmail(guest.email ?? "");
    setNotice(`Using existing guest ${guest.name}.`);
    setError(null);
  }

  function changeDates(nextCheckIn: string, nextCheckOut: string) {
    setCheckIn(nextCheckIn);
    setCheckOut(nextCheckOut);
    setAvailableRooms([]);
    if (!isEdit) setSelectedRoomIds([]);
  }

  async function findRooms() {
    if (!isValidHotelDateRange(checkIn, checkOut)) {
      setError("Check-out must be after check-in.");
      return;
    }
    setFindingRooms(true);
    setError(null);
    setNotice(null);
    try {
      setAvailableRooms(await hotelApi.getAvailableRooms(checkIn, checkOut));
      setNotice("Availability refreshed. Current rooms stay selected and will be checked again when saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setFindingRooms(false);
    }
  }

  function toggleRoom(roomId: string) {
    setSelectedRoomIds((current) => current.includes(roomId)
      ? current.filter((id) => id !== roomId)
      : [...current, roomId]);
  }

  async function nextStep() {
    if (!isEdit && step === 1 && (!guestPhone.trim() || !guestName.trim())) {
      setError("Search for a guest or enter their name and phone number.");
      return;
    }
    if (step === (isEdit ? 1 : 2) && (!isValidHotelDateRange(checkIn, checkOut) || adults < 1 || children < 0)) {
      setError("Enter a valid stay with check-out after check-in, at least one adult, and zero or more children.");
      return;
    }
    if (step === (isEdit ? 1 : 2)) {
      setFindingRooms(true);
      setError(null);
      try {
        setAvailableRooms(await hotelApi.getAvailableRooms(checkIn, checkOut));
      } catch (cause) {
        setError(humanizeApiError(cause));
        return;
      } finally {
        setFindingRooms(false);
      }
    }
    if (step === 3 && !selectedRoomIds.length) {
      setError("Select at least one room.");
      return;
    }
    setError(null);
    setStep((current) => Math.min(5, current + 1));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!isValidHotelDateRange(checkIn, checkOut) || !selectedRoomIds.length || capacityError || saving) {
      setError(capacityError
        ? `Selected rooms fit at most ${capacity.adults} adults and ${capacity.children} children.`
        : "Review the stay dates and selected rooms.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const freshAvailable = await hotelApi.getAvailableRooms(checkIn, checkOut);
      const freshIds = new Set(freshAvailable.map(({ id }) => id));
      const unavailableNewRoom = selectedRoomIds.find((id) => !freshIds.has(id) && !originalRoomIds.includes(id));
      if (unavailableNewRoom) {
        setAvailableRooms(freshAvailable);
        setError("A selected room is no longer available. Room choices have been refreshed; select another room and save again.");
        setStep(3);
        return;
      }

      const result = isEdit && booking
        ? await hotelApi.updateBooking(booking.id, {
            checkInDate: checkIn,
            checkOutDate: checkOut,
            adults,
            children,
            roomIds: selectedRoomIds,
            specialRequests: requests.trim() || null,
          })
        : await hotelApi.createBooking({
            customer: { name: guestName.trim(), phone: guestPhone.trim(), email: guestEmail.trim() || null },
            checkInDate: checkIn,
            checkOutDate: checkOut,
            adults,
            children,
            roomIds: selectedRoomIds,
            specialRequests: requests.trim() || null,
            status: "pending",
          });
      onSaved(result);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        try {
          setAvailableRooms(await hotelApi.getAvailableRooms(checkIn, checkOut));
        } catch (refreshError) {
          setError(`${humanizeApiError(cause)} Availability could not be refreshed: ${humanizeApiError(refreshError)}`);
          setStep(3);
          return;
        }
        setError(`Availability changed before the booking could be saved. ${humanizeApiError(cause)} Choose another room and try again.`);
        setStep(3);
      } else {
        setError(humanizeApiError(cause));
      }
    } finally {
      setSaving(false);
    }
  }

  const steps = isEdit
    ? ["Stay", "Rooms", "Summary", "Requests"]
    : ["Guest", "Dates & guests", "Rooms", "Summary", "Requests"];

  return (
    <Card>
      <form className="space-y-5" onSubmit={(event) => void submit(event)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-medium">{isEdit ? `Edit booking ${booking?.bookingReference}` : "Create hotel booking"}</h2>
            <p className="text-sm text-muted-foreground">{isEdit ? "Availability and capacity are checked again when you save." : "Manual booking by phone or walk-in."}</p>
          </div>
          <Button type="button" variant="outline" onClick={onCancel}>Close</Button>
        </div>
        <ol className="grid gap-2 sm:grid-cols-5" aria-label="Booking steps">
          {steps.map((label, index) => {
            const stepNumber = index + 1;
            return <li key={label} aria-current={step === stepNumber ? "step" : undefined} className={`rounded-lg px-3 py-2 text-xs ${step === stepNumber ? "bg-primary text-primary-foreground" : "bg-soft text-muted-foreground"}`}>
              <span className="font-semibold">{stepNumber}.</span> {label}
            </li>;
          })}
        </ol>

        {error && <HotelNotice error>{error}</HotelNotice>}
        {notice && <HotelNotice>{notice}</HotelNotice>}

        {!isEdit && step === 1 && <section className="space-y-4">
          <h3 className="font-medium">Step 1 · Guest</h3>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Search existing guest by phone" htmlFor="booking-guest-search"><Input id="booking-guest-search" inputMode="tel" value={guestPhone} onChange={(event) => { setGuestPhone(event.target.value); setSelectedGuest(null); setGuestSearchDone(false); }} /></Field>
            <Button type="button" variant="outline" onClick={() => void searchGuestByPhone()}>Search phone</Button>
          </div>
          {guestSearchDone && guestMatches.length > 0 && <div className="space-y-2">
            <p className="text-sm font-medium">Matching existing guest</p>
            {guestMatches.map((guest) => <button key={guest.id} type="button" onClick={() => chooseGuest(guest)} className={`block w-full rounded-lg border p-3 text-left text-sm ${selectedGuest?.id === guest.id ? "border-primary bg-soft" : "border-border"}`}>
              <span className="font-medium">{guest.name}</span><span className="ml-2 text-muted-foreground">{guest.phone}{guest.email ? ` · ${guest.email}` : ""}</span>
            </button>)}
          </div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Guest name" htmlFor="booking-guest-name"><Input id="booking-guest-name" required maxLength={100} value={guestName} onChange={(event) => { setGuestName(event.target.value); setSelectedGuest(null); }} /></Field>
            <Field label="Phone" htmlFor="booking-guest-phone"><Input id="booking-guest-phone" required pattern="\+?[0-9]{7,15}" value={guestPhone} onChange={(event) => { setGuestPhone(event.target.value); setSelectedGuest(null); }} /></Field>
            <Field label="Email (optional)" htmlFor="booking-guest-email"><Input id="booking-guest-email" type="email" maxLength={100} value={guestEmail} onChange={(event) => setGuestEmail(event.target.value)} /></Field>
          </div>
          <p className="text-xs text-muted-foreground">{selectedGuest ? "Booking this existing guest." : "If no guest matches the phone, a customer record will be created when you save."}</p>
        </section>}

        {step === (isEdit ? 1 : 2) && <section className="space-y-4">
          <h3 className="font-medium">{isEdit ? "Stay and guests" : "Step 2 · Dates and guests"}</h3>
          <DateRangePicker checkIn={checkIn} checkOut={checkOut} onCheckInChange={(value) => changeDates(value, checkOut)} onCheckOutChange={(value) => changeDates(checkIn, value)} prefix="booking-form" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Adults" htmlFor="booking-form-adults"><Input id="booking-form-adults" required type="number" min={1} step={1} value={adults} onChange={(event) => setAdults(Number(event.target.value))} /></Field>
            <Field label="Children" htmlFor="booking-form-children"><Input id="booking-form-children" required type="number" min={0} step={1} value={children} onChange={(event) => setChildren(Number(event.target.value))} /></Field>
          </div>
        </section>}

        {step === (isEdit ? 2 : 3) && <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-medium">{isEdit ? "Rooms" : "Step 3 · Rooms"}</h3>
            <Button type="button" variant="outline" loading={findingRooms} disabled={!isValidHotelDateRange(checkIn, checkOut)} onClick={() => void findRooms()}>Refresh availability</Button>
          </div>
          {loadingTypes && <LoadingStatus label="Loading room rates and capacity" />}
          {pickerRooms.length === 0
            ? <HotelRoomPicker rooms={[]} selectedRoomIds={selectedRoomIds} onToggle={toggleRoom} emptyMessage={availableRooms.length === 0 && !isEdit ? "Refresh availability to see rooms for this stay." : "No available rooms for these dates."} />
            : <HotelRoomPicker rooms={pickerRooms} selectedRoomIds={selectedRoomIds} onToggle={toggleRoom} currentRoomIds={originalRoomIds} />}
          {selectedRoomIds.length > 0 && <div className="space-y-1 text-sm">
            <p>Capacity selected: up to {capacity.adults} adults and {capacity.children} children.</p>
            {capacityError && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-danger">These rooms are too small for {adults} adults and {children} children. Select more rooms or reduce the guest count.</p>}
          </div>}
        </section>}

        {step === (isEdit ? 3 : 4) && <section className="space-y-4">
          <h3 className="font-medium">{isEdit ? "Stay summary" : "Step 4 · Live summary"}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="bg-soft"><p className="text-xs text-muted-foreground">Nights</p><p className="mt-1 text-xl font-semibold">{nights}</p></Card>
            <Card className="bg-soft"><p className="text-xs text-muted-foreground">Rooms selected</p><p className="mt-1 text-xl font-semibold">{selectedRooms.length}</p></Card>
            <Card className="bg-soft"><p className="text-xs text-muted-foreground">Total</p><p className="mt-1 text-xl font-semibold">{formatHotelMoney(total)}</p></Card>
          </div>
          {selectedRooms.length === 0 ? <p className="text-sm text-danger">No rooms selected.</p> : <ul className="divide-y divide-border rounded-lg border border-border">
            {selectedRooms.map((room) => {
              const priorRate = booking?.rooms.find(({ roomId }) => roomId === room.id)?.nightlyRate;
              const rate = room.roomType.basePrice ?? roomTypes.find(({ id }) => id === room.roomTypeId)?.basePrice ?? priorRate ?? "0";
              return <li key={room.id} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                <span>{room.roomType.name} {room.roomNumber} · {formatHotelMoney(rate)} / night × {nights}</span>
                <strong>{formatHotelMoney(Number(rate) * nights)}</strong>
              </li>;
            })}
          </ul>}
          {capacityError && <p role="alert" className="text-sm text-danger">Room capacity is below the guest count; adjust rooms or guests before saving.</p>}
          <p className="text-xs text-muted-foreground">The backend recalculates the total using its room-rate snapshot.</p>
        </section>}

        {step === (isEdit ? 4 : 5) && <section className="space-y-4">
          <h3 className="font-medium">{isEdit ? "Special requests" : "Step 5 · Special requests"}</h3>
          <label className="block text-sm"><span className="mb-1 block font-medium">Special requests (optional)</span>
            <textarea maxLength={2000} className="min-h-28 w-full rounded-lg border border-border bg-background px-3 py-2" value={requests} onChange={(event) => setRequests(event.target.value)} />
          </label>
          <p className="rounded-lg bg-soft p-3 text-sm">Stay: {checkIn} to {checkOut} · {nights} nights · {adults} adults · {children} children · {selectedRooms.map(({ roomNumber }) => roomNumber).join(", ") || "No rooms"} · {formatHotelMoney(total)}</p>
          {capacityError && <p role="alert" className="text-sm text-danger">Rooms do not have enough capacity for this guest count.</p>}
        </section>}

        <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" disabled={step <= 1 || saving} onClick={() => { setError(null); setStep((current) => current - 1); }}>Back</Button>
          {step < 5 ? <Button type="button" loading={findingRooms} disabled={saving || findingRooms} onClick={() => void nextStep()}>Continue</Button> : <Button type="submit" loading={saving} disabled={saving || capacityError || selectedRoomIds.length === 0}>{isEdit ? "Save booking changes" : "Save booking"}</Button>}
        </div>
      </form>
    </Card>
  );
}
