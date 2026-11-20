"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminFeedback } from "@/providers/AdminFeedbackProvider";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, uploadHotelRoomTypeImage, type HotelAmenity, type HotelRoomType } from "@/lib/hotelApi";
import { formatHotelMoney, HotelManagerOnly, HotelNotice } from "./HotelShared";
import { useAdminRole } from "@/components/admin/AuthGate";
import Image from "next/image";

type RoomTypeForm = {
  name: string;
  description: string;
  maxAdults: number;
  maxChildren: number;
  basePrice: string;
  amenityIds: string[];
};

const EMPTY_FORM: RoomTypeForm = {
  name: "",
  description: "",
  maxAdults: 1,
  maxChildren: 0,
  basePrice: "",
  amenityIds: [],
};
const MAX_IMAGES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function HotelRoomTypesView() {
  const { confirm, notify } = useAdminFeedback();
  const role = useAdminRole();
  const canManage = role === "owner" || role === "admin";
  const [roomTypes, setRoomTypes] = useState<HotelRoomType[] | null>(null);
  const [amenities, setAmenities] = useState<HotelAmenity[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RoomTypeForm>(EMPTY_FORM);
  const [images, setImages] = useState<NonNullable<HotelRoomType["images"]>>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const loadLists = useCallback(async () => {
    const [types, activeAmenities] = await Promise.all([
      hotelApi.getRoomTypes(),
      hotelApi.getAmenities(),
    ]);
    setRoomTypes(types);
    setAmenities(activeAmenities);
  }, []);

  useEffect(() => {
    if (!canManage) return;
    let active = true;
    Promise.all([hotelApi.getRoomTypes(), hotelApi.getAmenities()]).then(([types, activeAmenities]) => {
      if (!active) return;
      setRoomTypes(types);
      setAmenities(activeAmenities);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt, canManage]);

  async function loadDetails(id: string) {
    const roomType = await hotelApi.getRoomType(id);
    setEditingId(id);
    setForm({
      name: roomType.name,
      description: roomType.description ?? "",
      maxAdults: roomType.maxAdults,
      maxChildren: roomType.maxChildren,
      basePrice: roomType.basePrice,
      amenityIds: roomType.amenities.map(({ id: amenityId }) => amenityId),
    });
    setImages(roomType.images ?? []);
    setError(null);
    setNotice(null);
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImages([]);
    setError(null);
    setNotice(null);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.basePrice || saving) return;
    const body = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      maxAdults: form.maxAdults,
      maxChildren: form.maxChildren,
      basePrice: Number(form.basePrice),
    };
    if (!Number.isFinite(body.basePrice) || body.basePrice <= 0) {
      setError("Enter a base price greater than zero.");
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      let id = editingId;
      if (id) {
        await hotelApi.updateRoomType(id, body);
        await hotelApi.replaceRoomTypeAmenities(id, form.amenityIds);
      } else {
        const created = await hotelApi.createRoomType(body);
        id = created.id;
        await hotelApi.replaceRoomTypeAmenities(id, form.amenityIds);
        setEditingId(id);
        setImages(created.images ?? []);
        setNotice("Room type created. It is visible publicly with a placeholder until you add a photo.");
      }
      await loadLists();
      if (id) {
        const details = await hotelApi.getRoomType(id);
        setImages(details.images ?? []);
        if (editingId) setNotice("Room type saved.");
      }
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  async function uploadFile(file?: File) {
    if (!file || !editingId) return;
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      setError("A room type can have at most 5 photos.");
      return;
    }
    setUploading(true);
    setProgress(0);
    setError(null);
    setNotice(null);
    try {
      await uploadHotelRoomTypeImage(editingId, file, setProgress);
      const details = await hotelApi.getRoomType(editingId);
      setImages(details.images ?? []);
      await loadLists();
      setNotice("Photo uploaded.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  async function deleteImage(imageId: string) {
    if (!editingId || images.length <= 1 || uploading) return;
    if (!await confirm({
      title: "Delete room photo?",
      message: "Delete this room type photo?",
      confirmLabel: "Delete",
      variant: "destructive",
    })) return;
    setError(null);
    setNotice(null);
    try {
      await hotelApi.deleteRoomTypeImage(editingId, imageId);
      const details = await hotelApi.getRoomType(editingId);
      setImages(details.images ?? []);
      await loadLists();
      notify("success", "Photo deleted.");
    } catch (cause) {
      notify("error", humanizeApiError(cause));
    }
  }

  async function makeCover(imageId: string) {
    if (!editingId || images[0]?.id === imageId || uploading) return;
    const ordered = [imageId, ...images.filter((image) => image.id !== imageId).map(({ id }) => id)];
    try {
      const updated = await hotelApi.reorderRoomTypeImages(editingId, ordered);
      setImages(updated);
      await loadLists();
      setNotice("Cover photo updated.");
      setError(null);
    } catch (cause) {
      setError(humanizeApiError(cause));
    }
  }

  function toggleAmenity(amenityId: string) {
    setForm((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(amenityId)
        ? current.amenityIds.filter((id) => id !== amenityId)
        : [...current.amenityIds, amenityId],
    }));
  }

  if (!canManage) return <HotelManagerOnly />;
  if (!roomTypes && !error) return <Skeleton className="h-72" />;
  if (!roomTypes) {
    return <StateMessage title="Couldn't load room types" description={error ?? undefined}>
      <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
    </StateMessage>;
  }

  return (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
        <Card className="overflow-x-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-medium">Room types</h2>
            <Button onClick={reset}>Add room type</Button>
          </div>
          {error && <HotelNotice error>{error}</HotelNotice>}
          {roomTypes.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No room types have been added.</p>
          ) : (
            <table className="w-full min-w-[50rem] text-left text-sm">
              <thead><tr className="border-b border-border text-muted-foreground">
                <th className="py-3 pr-4">Cover</th><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Price / night</th>
                <th className="py-3 pr-4">Capacity</th><th className="py-3 pr-4">Rooms</th><th className="py-3 pr-4">Amenities</th><th className="py-3 pr-4">Photos</th><th className="py-3">Edit</th>
              </tr></thead>
              <tbody>
                {roomTypes.map((roomType) => (
                  <tr key={roomType.id} className="border-b border-border/70 last:border-0">
                    <td className="py-3 pr-4">
                      {roomType.coverImage ? <Image src={roomType.coverImage.url} alt={`${roomType.name} cover`} width={80} height={56} unoptimized className="h-14 w-20 rounded-lg object-cover" /> : <span className="text-muted-foreground">No photo</span>}
                    </td>
                    <td className="py-3 pr-4 font-medium">{roomType.name}</td>
                    <td className="py-3 pr-4">{formatHotelMoney(roomType.basePrice)}</td>
                    <td className="py-3 pr-4">{roomType.maxAdults} adults · {roomType.maxChildren} children</td>
                    <td className="py-3 pr-4">{roomType.roomCount}</td>
                    <td className="py-3 pr-4">{roomType.amenities.length}</td>
                    <td className="py-3 pr-4"><Badge tone={roomType.hasImages ? "success" : "muted"}>{roomType.hasImages ? "Has photo" : "No photo"}</Badge></td>
                    <td className="py-3"><Button size="sm" variant="outline" onClick={() => void loadDetails(roomType.id).catch((cause: unknown) => setError(humanizeApiError(cause)))}>Edit</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card>
          <form className="space-y-4" onSubmit={(event) => void save(event)}>
            <h2 className="font-medium">{editingId ? "Edit room type" : "New room type"}</h2>
            <Field label="Name" htmlFor="hotel-room-type-name">
              <Input id="hotel-room-type-name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Description</span>
              <textarea id="hotel-room-type-description" maxLength={2000} className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Max adults" htmlFor="hotel-max-adults"><Input id="hotel-max-adults" required type="number" min={1} step={1} value={form.maxAdults} onChange={(event) => setForm({ ...form, maxAdults: Number(event.target.value) })} /></Field>
              <Field label="Max children" htmlFor="hotel-max-children"><Input id="hotel-max-children" required type="number" min={0} step={1} value={form.maxChildren} onChange={(event) => setForm({ ...form, maxChildren: Number(event.target.value) })} /></Field>
            </div>
            <Field label="Base price per night (ETB)" htmlFor="hotel-base-price">
              <Input id="hotel-base-price" required type="number" min="0.01" step="0.01" value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: event.target.value })} />
            </Field>
            <div>
              <p className="mb-2 text-sm font-medium">Active amenities</p>
              {amenities.length === 0 ? <p className="text-sm text-muted-foreground">Add active amenities to assign them here.</p> : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {amenities.map((amenity) => (
                    <label key={amenity.id} className="flex items-center gap-2 rounded-lg border border-border p-2 text-sm">
                      <input type="checkbox" checked={form.amenityIds.includes(amenity.id)} onChange={() => toggleAmenity(amenity.id)} />
                      {amenity.icon && <span aria-hidden="true">{amenity.icon}</span>}
                      <span>{amenity.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-lg bg-soft p-3 text-sm">
              <p className="font-medium">Physical rooms using this type: {roomTypes.find(({ id }) => id === editingId)?.roomCount ?? 0}</p>
              <p className="mt-1 text-muted-foreground">Room count is managed from <Link className="underline" href="/admin/hotel/rooms">Hotel Rooms</Link>.</p>
            </div>
            {error && <HotelNotice error>{error}</HotelNotice>}
            {notice && <HotelNotice>{notice}</HotelNotice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={saving}>{editingId ? "Save changes" : "Create room type"}</Button>
              {editingId && <Button type="button" variant="outline" disabled={saving || uploading} onClick={reset}>New room type</Button>}
            </div>
          </form>

          {editingId && (
            <section className="mt-6 border-t border-border pt-5">
              <h3 className="mb-1 font-medium">Room type photos</h3>
              <p className="mb-4 text-sm text-muted-foreground">Upload 1–5 JPEG, PNG or WebP images, up to 5 MB each. The first photo is the cover.</p>
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {images.map((image, index) => (
                    <div key={image.id} className="rounded-lg border border-border p-2">
                      <Image src={image.url} alt={`${form.name} photo ${index + 1}`} width={320} height={112} unoptimized className="h-28 w-full rounded-md object-cover" />
                      {index === 0 && <Badge tone="success">Cover</Badge>}
                      <div className="mt-2 flex flex-wrap gap-2">
                        {index !== 0 && <Button size="sm" variant="outline" disabled={uploading} onClick={() => void makeCover(image.id)}>Make cover</Button>}
                        <Button size="sm" variant="outline" disabled={images.length <= 1 || uploading} title={images.length <= 1 ? "A room type must keep at least one photo." : "Delete this photo"} onClick={() => void deleteImage(image.id)}>Delete</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {images.length < MAX_IMAGES && (
                <label className="mt-4 block text-sm">
                  <span className="mb-2 block font-medium">Upload photo ({images.length}/{MAX_IMAGES})</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => {
                    void uploadFile(event.target.files?.[0]);
                    event.currentTarget.value = "";
                  }} />
                </label>
              )}
              {uploading && <div className="mt-3" role="status" aria-label="Uploading room photo">
                <div className="mb-1 flex justify-between text-sm"><span>Uploading photo</span><span>{progress}%</span></div>
                <progress className="w-full" max={100} value={progress} />
              </div>}
            </section>
          )}
        </Card>
      </div>
  );
}
