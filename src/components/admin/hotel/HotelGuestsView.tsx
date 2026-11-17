"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminRole } from "@/components/admin/AuthGate";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelGuest, type HotelGuestDetails } from "@/lib/hotelApi";
import { formatHotelMoney, HotelBookingStatusBadge, HotelNotice } from "./HotelShared";

const TAKE = 50;

const EMPTY_DETAILS: HotelGuestDetails = {
  nationality: null,
  dateOfBirth: null,
  passportNumber: null,
  address: null,
};

export function HotelGuestsView() {
  const role = useAdminRole();
  const canSeePassport = role === "owner" || role === "admin";
  const [guests, setGuests] = useState<HotelGuest[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Awaited<ReturnType<typeof hotelApi.getGuest>> | null>(null);
  const [search, setSearch] = useState("");
  const [skip, setSkip] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState<HotelGuestDetails>(EMPTY_DETAILS);

  useEffect(() => {
    let active = true;
    hotelApi.getGuests({ search: search.trim() || undefined, skip, take: TAKE })
      .then((rows) => {
        if (!active) return;
        setGuests(rows);
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt, search, skip]);

  async function openGuest(guest: HotelGuest) {
    setSelectedId(guest.id);
    setSelected(null);
    setError(null);
    setNotice(null);
    try {
      const full = await hotelApi.getGuest(guest.id);
      setSelected(full);
      setGuestName(full.name);
      setPhone(full.phone);
      setEmail(full.email ?? "");
      setDetails(full.guestDetails ?? EMPTY_DETAILS);
    } catch (cause) {
      setError(humanizeApiError(cause));
    }
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.updateGuest(selected.id, {
        name: guestName.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
      });
      const full = await hotelApi.getGuest(selected.id);
      setSelected(full);
      setGuests((current) => current?.map((row) => row.id === full.id
        ? { ...row, name: full.name, phone: full.phone, email: full.email }
        : row) ?? current);
      setNotice("Guest profile saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  async function saveDetails(event: FormEvent) {
    event.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.updateGuestDetails(selected.id, {
        nationality: details.nationality?.trim() || null,
        dateOfBirth: details.dateOfBirth || null,
        ...(canSeePassport ? { passportNumber: details.passportNumber?.trim() || null } : {}),
        address: details.address?.trim() || null,
      });
      const full = await hotelApi.getGuest(selected.id);
      setSelected(full);
      setDetails(full.guestDetails ?? EMPTY_DETAILS);
      setNotice("Guest details saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  if (!guests && loading) return <Skeleton className="h-72" />;
  if (!guests && error) return <StateMessage title="Couldn't load hotel guests" description={error}>
    <Button onClick={() => { setLoading(true); setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Search guests by name, phone or email" htmlFor="hotel-guest-search"><Input id="hotel-guest-search" value={search} onChange={(event) => { setLoading(true); setSkip(0); setSearch(event.target.value); }} /></Field>
          <Button variant="outline" loading={loading} onClick={() => { setLoading(true); setAttempt((value) => value + 1); }}>Refresh</Button>
        </div>
      </Card>
      <Card className="overflow-x-auto">
        {!guests || guests.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{guests?.length === 0 ? "No guests match this search." : "No hotel guests to show."}</p> : (
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Guest</th><th className="py-3 pr-4">Phone</th><th className="py-3 pr-4">Email</th><th className="py-3 pr-4">Hotel stays</th><th className="py-3">Profile</th></tr></thead>
            <tbody>{guests.map((guest) => <tr key={guest.id} className="border-b border-border/70 last:border-0">
              <td className="py-3 pr-4 font-medium">{guest.name}</td><td className="py-3 pr-4">{guest.phone}</td><td className="py-3 pr-4">{guest.email || "—"}</td><td className="py-3 pr-4">{guest.hotelReservationCount}</td>
              <td className="py-3"><Button size="sm" variant="outline" onClick={() => void openGuest(guest)}>View / edit</Button></td>
            </tr>)}</tbody>
          </table>
        )}
        {loading && guests && <p className="mt-3 text-sm text-muted-foreground">Updating guest list…</p>}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" disabled={skip === 0 || loading} onClick={() => { setLoading(true); setSkip((value) => Math.max(0, value - TAKE)); }}>Previous</Button>
          <span className="text-sm text-muted-foreground">{guests?.length ? `${skip + 1}–${skip + guests.length}` : "No results"}</span>
          <Button variant="outline" disabled={!guests || guests.length < TAKE || loading} onClick={() => { setLoading(true); setSkip((value) => value + TAKE); }}>Next</Button>
        </div>
      </Card>

      <Dialog open={selectedId !== null} onClose={() => { setSelectedId(null); setSelected(null); }} title={selected?.name ?? "Guest profile"} description={selected ? `${selected.phone}${selected.email ? ` · ${selected.email}` : ""}` : "Loading guest profile…"} contentClassName="mt-5 max-h-[75vh] space-y-5 overflow-y-auto">
        {!selected && selectedId && <p className="text-sm text-muted-foreground">{error ?? "Loading guest…"}</p>}
        {selected && <>
          {error && <HotelNotice error>{error}</HotelNotice>}
          {notice && <HotelNotice>{notice}</HotelNotice>}
          <form className="space-y-3" onSubmit={(event) => void saveProfile(event)}>
            <h3 className="font-medium">Contact details</h3>
            <Field label="Name" htmlFor="hotel-guest-name"><Input id="hotel-guest-name" required maxLength={100} value={guestName} onChange={(event) => setGuestName(event.target.value)} /></Field>
            <Field label="Phone" htmlFor="hotel-guest-phone"><Input id="hotel-guest-phone" required pattern="\+?[0-9]{7,15}" value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
            <Field label="Email" htmlFor="hotel-guest-email"><Input id="hotel-guest-email" type="email" maxLength={100} value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
            <Button type="submit" loading={saving}>Save contact</Button>
          </form>

          <form className="space-y-3 border-t border-border pt-4" onSubmit={(event) => void saveDetails(event)}>
            <h3 className="font-medium">Guest details</h3>
            <Field label="Nationality" htmlFor="hotel-guest-nationality"><Input id="hotel-guest-nationality" maxLength={100} value={details.nationality ?? ""} onChange={(event) => setDetails({ ...details, nationality: event.target.value })} /></Field>
            <Field label="Date of birth" htmlFor="hotel-guest-birth"><Input id="hotel-guest-birth" type="date" value={details.dateOfBirth?.slice(0, 10) ?? ""} onChange={(event) => setDetails({ ...details, dateOfBirth: event.target.value || null })} /></Field>
            {canSeePassport ? <Field label="Passport number" htmlFor="hotel-guest-passport"><Input id="hotel-guest-passport" maxLength={50} value={details.passportNumber ?? ""} onChange={(event) => setDetails({ ...details, passportNumber: event.target.value })} /></Field> : details.passportNumber && <p className="text-sm">Passport: {details.passportNumber}</p>}
            <label className="block text-sm"><span className="mb-1 block font-medium">Address</span><textarea maxLength={255} className="min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2" value={details.address ?? ""} onChange={(event) => setDetails({ ...details, address: event.target.value })} /></label>
            <Button type="submit" loading={saving}>Save guest details</Button>
          </form>

          <div className="border-t border-border pt-4">
            <h3 className="mb-2 font-medium">Hotel reservation history</h3>
            {selected.hotelReservations.length === 0 ? <p className="text-sm text-muted-foreground">No hotel stays yet.</p> : <ul className="space-y-2">
              {selected.hotelReservations.map((reservation) => <li key={reservation.id} className="rounded-lg border border-border p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2"><strong>{reservation.bookingReference}</strong><HotelBookingStatusBadge status={reservation.status} /></div>
                <p className="mt-1 text-muted-foreground">{reservation.checkInDate.slice(0, 10)} to {reservation.checkOutDate.slice(0, 10)} · {reservation.adults} adults, {reservation.children} children</p>
                <p className="mt-1">{formatHotelMoney(reservation.totalAmount)}</p>
              </li>)}
            </ul>}
          </div>
          <div className="flex justify-end"><Button variant="outline" onClick={() => { setSelectedId(null); setSelected(null); }}>Close</Button></div>
        </>}
      </Dialog>
    </div>
  );
}
