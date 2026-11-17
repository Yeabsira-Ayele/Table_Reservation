"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminRole } from "@/components/admin/AuthGate";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelGuestDetails, type HotelGuestStay } from "@/lib/hotelApi";
import { formatHotelMoney, HotelBookingStatusBadge, HotelNotice } from "./HotelShared";

type GuestProfile = Awaited<ReturnType<typeof hotelApi.getGuest>>;
type GuestStayWithRooms = HotelGuestStay & { rooms: NonNullable<HotelGuestStay["rooms"]> };

const EMPTY_DETAILS: HotelGuestDetails = {
  nationality: null,
  dateOfBirth: null,
  passportNumber: null,
  address: null,
};

export function HotelGuestProfileView({ id }: { id: string }) {
  const role = useAdminRole();
  const canSeePassport = role === "owner" || role === "admin";
  const [guest, setGuest] = useState<GuestProfile | null>(null);
  const [stays, setStays] = useState<GuestStayWithRooms[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState<HotelGuestDetails>(EMPTY_DETAILS);
  const [showIdDetails, setShowIdDetails] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await hotelApi.getGuest(id);
      const reservationDetails = await Promise.all(
        profile.hotelReservations.map((reservation) => hotelApi.getBooking(reservation.id)),
      );
      setGuest(profile);
      setStays(profile.hotelReservations.map((reservation, index) => ({
        ...reservation,
        rooms: reservationDetails[index].rooms,
      })));
      setName(profile.name);
      setPhone(profile.phone);
      setEmail(profile.email ?? "");
      setDetails(profile.guestDetails ?? EMPTY_DETAILS);
      setError(null);
    } catch (cause) {
      setGuest(null);
      setError(humanizeApiError(cause));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await hotelApi.getGuest(id);
        const reservationDetails = await Promise.all(
          profile.hotelReservations.map((reservation) => hotelApi.getBooking(reservation.id)),
        );
        if (!active) return;
        setGuest(profile);
        setStays(profile.hotelReservations.map((reservation, index) => ({
          ...reservation,
          rooms: reservationDetails[index].rooms,
        })));
        setName(profile.name);
        setPhone(profile.phone);
        setEmail(profile.email ?? "");
        setDetails(profile.guestDetails ?? EMPTY_DETAILS);
        setError(null);
      } catch (cause) {
        if (active) {
          setGuest(null);
          setError(humanizeApiError(cause));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [attempt, id]);

  async function saveContact(event: FormEvent) {
    event.preventDefault();
    if (!guest || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.updateGuest(guest.id, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
      });
      await load();
      setNotice("Guest contact information saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  async function saveIdDetails(event: FormEvent) {
    event.preventDefault();
    if (!guest || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.updateGuestDetails(guest.id, {
        nationality: details.nationality?.trim() || null,
        dateOfBirth: details.dateOfBirth || null,
        ...(canSeePassport ? { passportNumber: details.passportNumber?.trim() || null } : {}),
        address: details.address?.trim() || null,
      });
      await load();
      setNotice("Guest ID details saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  if (!guest && loading) return <Skeleton className="h-96" />;
  if (!guest) return <StateMessage title="Couldn't load hotel guest profile" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setLoading(true); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-serif text-2xl font-semibold">{guest.name}</h2><p className="text-sm text-muted-foreground">Hotel guest profile</p></div>
        <Link className={buttonVariants({ variant: "outline" })} href="/admin/hotel/guests">Back to guests</Link>
      </div>
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}

      <Card>
        <form className="space-y-4" onSubmit={(event) => void saveContact(event)}>
          <h3 className="font-medium">Contact information</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Name" htmlFor="guest-profile-name"><Input id="guest-profile-name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></Field>
            <Field label="Phone" htmlFor="guest-profile-phone"><Input id="guest-profile-phone" required pattern="\+?[0-9]{7,15}" value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
            <Field label="Email" htmlFor="guest-profile-email"><Input id="guest-profile-email" type="email" maxLength={100} value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
          </div>
          <Button type="submit" loading={saving}>Save contact</Button>
        </form>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-medium">ID details</h3><p className="text-sm text-muted-foreground">Optional guest identity details.</p></div>
          <Button type="button" variant="outline" aria-expanded={showIdDetails} onClick={() => setShowIdDetails((current) => !current)}>{showIdDetails ? "Hide ID details" : "Show ID details"}</Button>
        </div>
        {showIdDetails && <form className="mt-4 space-y-4 border-t border-border pt-4" onSubmit={(event) => void saveIdDetails(event)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nationality" htmlFor="guest-nationality"><Input id="guest-nationality" maxLength={100} value={details.nationality ?? ""} onChange={(event) => setDetails({ ...details, nationality: event.target.value })} /></Field>
            <Field label="Date of birth" htmlFor="guest-date-of-birth"><Input id="guest-date-of-birth" type="date" value={details.dateOfBirth?.slice(0, 10) ?? ""} onChange={(event) => setDetails({ ...details, dateOfBirth: event.target.value || null })} /></Field>
            {canSeePassport
              ? <Field label="Passport number" htmlFor="guest-passport"><Input id="guest-passport" maxLength={50} value={details.passportNumber ?? ""} onChange={(event) => setDetails({ ...details, passportNumber: event.target.value })} /></Field>
              : details.passportNumber && <p className="text-sm">Passport number (masked): {details.passportNumber}</p>}
            <label className="block text-sm"><span className="mb-1 block font-medium">Address</span><textarea maxLength={255} className="min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2" value={details.address ?? ""} onChange={(event) => setDetails({ ...details, address: event.target.value })} /></label>
          </div>
          <Button type="submit" loading={saving}>Save ID details</Button>
        </form>}
      </Card>

      <Card className="overflow-x-auto">
        <h3 className="mb-3 font-medium">Hotel stay history</h3>
        {stays.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No hotel stays yet.</p> : (
          <table className="w-full min-w-[62rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Reference</th><th className="py-3 pr-4">Dates</th><th className="py-3 pr-4">Rooms</th><th className="py-3 pr-4">Guests</th><th className="py-3 pr-4">Status</th><th className="py-3 pr-4">Total</th></tr></thead>
            <tbody>{stays.map((stay) => <tr key={stay.id} className="border-b border-border/70 last:border-0">
              <td className="py-3 pr-4"><Link className="font-medium text-primary underline" href={`/admin/hotel/bookings/${stay.id}`}>{stay.bookingReference}</Link></td>
              <td className="py-3 pr-4">{stay.checkInDate.slice(0, 10)} – {stay.checkOutDate.slice(0, 10)}</td>
              <td className="py-3 pr-4">{stay.rooms.map(({ room }) => `${room.roomType.name} ${room.roomNumber}`).join(", ") || "—"}</td>
              <td className="py-3 pr-4">{stay.adults} adults · {stay.children} children</td>
              <td className="py-3 pr-4"><HotelBookingStatusBadge status={stay.status} /></td>
              <td className="py-3 pr-4">{formatHotelMoney(stay.totalAmount)}</td>
            </tr>)}</tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
