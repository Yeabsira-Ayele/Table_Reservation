"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelAmenity } from "@/lib/hotelApi";
import { HotelManagerOnly, HotelNotice } from "./HotelShared";
import { useAdminRole } from "@/components/admin/AuthGate";

export function HotelAmenitiesView() {
  const role = useAdminRole();
  const canManage = role === "owner" || role === "admin";
  const [amenities, setAmenities] = useState<HotelAmenity[] | null>(null);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => {
    const data = await hotelApi.getAmenities(true);
    setAmenities(includeInactive ? data : data.filter((amenity) => amenity.isActive));
  }, [includeInactive]);

  useEffect(() => {
    if (!canManage) return;
    let active = true;
    hotelApi.getAmenities(true).then((data) => {
      if (active) {
        setAmenities(includeInactive ? data : data.filter((amenity) => amenity.isActive));
        setError(null);
      }
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt, canManage, includeInactive]);

  function startEdit(amenity: HotelAmenity) {
    setEditing(amenity.id);
    setName(amenity.name);
    setIcon(amenity.icon ?? "");
    setError(null);
    setNotice(null);
  }

  function reset() {
    setEditing(null);
    setName("");
    setIcon("");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (editing) await hotelApi.updateAmenity(editing, { name: name.trim(), icon: icon.trim() || null });
      else await hotelApi.createAmenity({ name: name.trim(), icon: icon.trim() || null });
      await load();
      reset();
      setNotice("Amenity saved.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(amenity: HotelAmenity) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (amenity.isActive) await hotelApi.deactivateAmenity(amenity.id);
      else await hotelApi.updateAmenity(amenity.id, { isActive: true });
      await load();
      setNotice(`${amenity.name} ${amenity.isActive ? "deactivated" : "activated"}.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!canManage) return <HotelManagerOnly />;
  if (!amenities && !error) return <Skeleton className="h-72" />;
  if (!amenities) {
    return <StateMessage title="Couldn't load amenities" description={error ?? undefined}>
      <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
    </StateMessage>;
  }

  return (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <Card className="overflow-x-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-medium">Hotel amenities</h2>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={includeInactive} onChange={(event) => setIncludeInactive(event.target.checked)} />
              Include inactive
            </label>
          </div>
          {error && <HotelNotice error>{error}</HotelNotice>}
          {notice && <HotelNotice>{notice}</HotelNotice>}
          {amenities.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No {includeInactive ? "" : "active "}amenities yet.</p>
          ) : (
            <table className="w-full min-w-[35rem] text-left text-sm">
              <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Icon</th><th className="py-3 pr-4">State</th><th className="py-3">Actions</th></tr></thead>
              <tbody>
                {amenities.map((amenity) => (
                  <tr key={amenity.id} className="border-b border-border/70 last:border-0">
                    <td className="py-3 pr-4 font-medium">{amenity.name}</td>
                    <td className="py-3 pr-4">{amenity.icon || "—"}</td>
                    <td className="py-3 pr-4"><Badge tone={amenity.isActive ? "success" : "muted"}>{amenity.isActive ? "Active" : "Inactive"}</Badge></td>
                    <td className="py-3"><div className="flex gap-2">
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => startEdit(amenity)}>Edit</Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => void toggleActive(amenity)}>{amenity.isActive ? "Deactivate" : "Activate"}</Button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card>
          <form className="space-y-4" onSubmit={(event) => void save(event)}>
            <h2 className="font-medium">{editing ? "Edit amenity" : "Add amenity"}</h2>
            <Field label="Name" htmlFor="hotel-amenity-name">
              <Input id="hotel-amenity-name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
            </Field>
            <Field label="Icon (optional)" htmlFor="hotel-amenity-icon">
              <Input id="hotel-amenity-icon" maxLength={50} value={icon} onChange={(event) => setIcon(event.target.value)} placeholder="e.g. wifi" />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" loading={busy}>{editing ? "Save changes" : "Add amenity"}</Button>
              {editing && <Button type="button" variant="outline" disabled={busy} onClick={reset}>Cancel</Button>}
            </div>
          </form>
        </Card>
      </div>
  );
}
