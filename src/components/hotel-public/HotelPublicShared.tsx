"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AirVent,
  Bath,
  BedDouble,
  Building2,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ConciergeBell,
  Coffee,
  DoorOpen,
  Dumbbell,
  Laptop,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sofa,
  Sparkles,
  Tv,
  Utensils,
  Waves,
  Wifi,
  Wine,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { LoadingImage } from "@/components/ui/loading-image";
import { LoadingStatus } from "@/components/ui/loading";
import { StateMessage } from "@/components/ui/state-message";
import { todayInRestaurant } from "@/lib/bookingTime";
import { formatHotelMoney } from "@/lib/hotelFormat";
import {
  addHotelNights,
  defaultHotelStayFrom,
  hotelStayHref,
  hotelStayNights,
  MAX_PUBLIC_HOTEL_ROOMS,
  type HotelPublicStay,
} from "@/lib/hotelPublicUtils";
import type { PublicHotelAmenity, PublicHotelImage, PublicHotelRoomType } from "@/lib/publicHotelApi";
import {
  hotelCardClass,
  hotelOutlineLinkClass,
  hotelPillLinkClass,
} from "./hotelPublicStyles";

const AMENITY_ICONS = [
  ["wifi", Wifi],
  ["snowflake", Snowflake],
  ["tv", Tv],
  ["wine", Wine],
  ["bed", BedDouble],
  ["shower", ShowerHead],
  ["shower-head", ShowerHead],
  ["bathtub", Bath],
  ["coffee", Coffee],
  ["shield-check", ShieldCheck],
  ["building", Building2],
  ["door-open", DoorOpen],
  ["laptop", Laptop],
  ["sparkles", Sparkles],
  ["clock", Clock3],
  ["utensils", Utensils],
  ["sofa", Sofa],
  ["waves", Waves],
  ["concierge-bell", ConciergeBell],
] as const;

const AMENITY_ICON_MATCHERS = [
  { match: /wifi|internet/, icon: Wifi },
  { match: /pool|beach|water/, icon: Waves },
  { match: /breakfast|coffee|tea/, icon: Coffee },
  { match: /parking|car/, icon: CarFront },
  { match: /air|climat|cool/, icon: AirVent },
  { match: /fitness|gym/, icon: Dumbbell },
  { match: /restaurant|dining/, icon: Utensils },
  { match: /television|tv/, icon: Tv },
  { match: /bed/, icon: BedDouble },
];

function subscribeToHotelDate(onChange: () => void) {
  let lastDate = todayInRestaurant();
  const timer = window.setInterval(() => {
    const currentDate = todayInRestaurant();
    if (currentDate !== lastDate) {
      lastDate = currentDate;
      onChange();
    }
  }, 60_000);
  return () => window.clearInterval(timer);
}

export function HotelSectionHeading({
  before,
  accent,
  after = "",
  subtitle,
}: {
  before: string;
  accent: string;
  after?: string;
  subtitle?: string;
}) {
  return (
    <header className="mx-auto mb-8 max-w-2xl text-center">
      <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {before} <span className="italic font-medium text-hotel-accent">{accent}</span>{after && ` ${after}`}
      </h2>
      {subtitle && <p className="mt-3 text-sm leading-relaxed text-hotel-muted sm:text-base">{subtitle}</p>}
    </header>
  );
}

export function HotelStaySearchForm({
  initialStay,
  onSearch,
  submitLabel = "Search rooms",
  actionPath = "/rooms/search",
  prefix = "hotel-search",
  className = "",
}: {
  initialStay?: HotelPublicStay;
  onSearch?: (stay: HotelPublicStay) => void;
  submitLabel?: string;
  actionPath?: string;
  prefix?: string;
  className?: string;
}) {
  const router = useRouter();
  const today = useSyncExternalStore(subscribeToHotelDate, todayInRestaurant, todayInRestaurant);
  const [stay, setStay] = useState<HotelPublicStay>(() => initialStay ?? {
    checkIn: "",
    checkOut: "",
    adults: 2,
    children: 0,
    roomCount: 1,
  });
  const [error, setError] = useState<string | null>(null);
  const fallbackStay = defaultHotelStayFrom(today);
  const activeStay = !stay.checkIn || stay.checkIn < today
    ? { ...fallbackStay, adults: stay.adults, children: stay.children, roomCount: stay.roomCount }
    : stay;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeStay.checkIn || !activeStay.checkOut || activeStay.checkOut <= activeStay.checkIn) {
      setError("Choose a check-out date after check-in.");
      return;
    }
    if (!Number.isInteger(activeStay.adults) || activeStay.adults < 1 || !Number.isInteger(activeStay.children) || activeStay.children < 0) {
      setError("Choose at least one adult and a valid number of children.");
      return;
    }
    setError(null);
    if (onSearch) onSearch(activeStay);
    else router.push(hotelStayHref(actionPath, activeStay));
  }

  return (
    <form onSubmit={submit} className={`hotel-search-form ${className}`}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <Field label="Check-in" htmlFor={`${prefix}-check-in`}>
          <Input id={`${prefix}-check-in`} type="date" min={today} required value={activeStay.checkIn}
            className="border-hotel-border bg-hotel-background text-hotel-foreground"
            onChange={(event) => setStay({
              ...activeStay,
              checkIn: event.target.value,
              checkOut: activeStay.checkOut <= event.target.value
                ? addHotelNights(event.target.value, 1)
                : activeStay.checkOut,
            })} />
        </Field>
        <Field label="Check-out" htmlFor={`${prefix}-check-out`}>
          <Input id={`${prefix}-check-out`} type="date" min={activeStay.checkIn ? addHotelNights(activeStay.checkIn, 1) : undefined} required value={activeStay.checkOut}
            className="border-hotel-border bg-hotel-background text-hotel-foreground"
            onChange={(event) => setStay({ ...activeStay, checkOut: event.target.value })} />
        </Field>
        <Field label="Adults" htmlFor={`${prefix}-adults`}>
          <Input id={`${prefix}-adults`} type="number" min={1} required value={activeStay.adults}
            className="border-hotel-border bg-hotel-background text-hotel-foreground"
            onChange={(event) => setStay({ ...activeStay, adults: Number(event.target.value) })} />
        </Field>
        <Field label="Children" htmlFor={`${prefix}-children`}>
          <Input id={`${prefix}-children`} type="number" min={0} required value={activeStay.children}
            className="border-hotel-border bg-hotel-background text-hotel-foreground"
            onChange={(event) => setStay({ ...activeStay, children: Number(event.target.value) })} />
        </Field>
        <Button type="submit" className="h-12 rounded-full bg-[#dbb65f] px-6 text-[#120d0a] hover:bg-[#f0ce7d]">
          {submitLabel}
        </Button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-hotel-danger">{error}</p>}
    </form>
  );
}

export function HotelAmenityList({
  amenities,
  limit,
  className = "",
}: {
  amenities: PublicHotelAmenity[];
  limit?: number;
  className?: string;
}) {
  const shown = limit ? amenities.slice(0, limit) : amenities;
  if (!shown.length) return <p className="text-sm text-hotel-muted">Amenities coming soon.</p>;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {shown.map((amenity) => {
        const searchText = `${amenity.icon ?? ""} ${amenity.name}`.toLowerCase();
        const iconKey = amenity.icon?.toLowerCase().trim();
        const Icon = AMENITY_ICONS.find(([key]) => key === iconKey)?.[1]
          ?? AMENITY_ICON_MATCHERS.find(({ match }) => match.test(searchText))?.icon
          ?? Sparkles;
        return (
          <li key={amenity.id} title={amenity.name}
            className="inline-flex items-center gap-2 rounded-full border border-hotel-border bg-hotel-soft px-3 py-1.5 text-xs text-hotel-muted">
            <Icon aria-hidden="true" className="size-4 text-hotel-accent" />
            <span>{amenity.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function HotelRoomTypeCard({
  roomType,
  stay,
  availability,
  checkingAvailability = false,
  roomCount,
  roomCountMax,
  onRoomCountChange,
  capacityWarning = false,
  includeStayInLinks = true,
  disableBooking = false,
  compact = false,
}: {
  roomType: PublicHotelRoomType;
  stay: HotelPublicStay;
  availability?: { totalPrice: string; availableCount: number };
  checkingAvailability?: boolean;
  roomCount?: number;
  roomCountMax?: number;
  onRoomCountChange?: (count: number) => void;
  capacityWarning?: boolean;
  includeStayInLinks?: boolean;
  disableBooking?: boolean;
  compact?: boolean;
}) {
  const nights = hotelStayNights(stay);
  const selectedStay = { ...stay, roomCount: roomCount ?? stay.roomCount };
  const href = includeStayInLinks ? hotelStayHref(`/rooms/${roomType.id}`, selectedStay) : `/rooms/${roomType.id}`;
  const bookingHref = includeStayInLinks ? hotelStayHref(`/rooms/${roomType.id}/book`, selectedStay) : `/rooms/${roomType.id}/book`;
  const bookDisabled = availability?.availableCount === 0 || checkingAvailability || capacityWarning || disableBooking;
  return (
    <article className={`${hotelCardClass} flex h-full flex-col overflow-hidden ${compact ? "min-w-0" : ""}`}>
      <Link href={href} aria-label={`View ${roomType.name}`} className={`group relative block overflow-hidden ${compact ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {roomType.coverImage?.url
          ? <LoadingImage src={roomType.coverImage.url} alt={roomType.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03]" />
          : <div className="grid size-full place-items-center bg-hotel-soft text-hotel-accent"><BedDouble className="size-12" /></div>}
        <span className="absolute left-3 top-3 rounded-full border border-hotel-accent/70 bg-hotel-background/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-hotel-accent">Room</span>
      </Link>
      <div className={`flex flex-1 flex-col ${compact ? "p-4" : "p-5"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-serif text-xl font-semibold">{roomType.name}</h3>
            <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-relaxed text-hotel-muted">{roomType.description || "A calm, comfortable stay with thoughtful details."}</p>
          </div>
          <p className="shrink-0 text-right">
            <span className="block text-xs text-hotel-muted">from</span>
            <strong className="font-serif text-lg text-hotel-accent">{formatHotelMoney(roomType.basePrice)}</strong>
            <span className="block text-[11px] text-hotel-muted">per night</span>
          </p>
        </div>
        <p className="mt-3 text-xs text-hotel-muted">Up to {roomType.capacity.maxAdults} adults{roomType.capacity.maxChildren ? ` · ${roomType.capacity.maxChildren} children` : ""}</p>
        <HotelAmenityList amenities={roomType.amenities} limit={4} className="mt-4" />
        {checkingAvailability ? (
          <div className="mt-4"><LoadingStatus label="Checking dates" /></div>
        ) : availability ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hotel-border/70 pt-3 text-sm">
            <span className="text-hotel-muted">{availability.availableCount} {availability.availableCount === 1 ? "room" : "rooms"} left</span>
            <span className="font-medium text-hotel-accent">{formatHotelMoney(Number(availability.totalPrice) * (roomCount ?? 1))} · {nights} {nights === 1 ? "night" : "nights"}</span>
          </div>
        ) : <p className="mt-4 border-t border-hotel-border/70 pt-3 text-sm text-hotel-muted">From {formatHotelMoney(roomType.basePrice)} per night</p>}
        {onRoomCountChange && <div className="mt-4">
          <HotelRoomQuantity id={`room-count-${roomType.id}`} value={roomCount ?? 1}
            max={roomCountMax ?? availability?.availableCount ?? 1} onChange={onRoomCountChange} />
          {capacityWarning && <HotelCapacityWarning adults={stay.adults} childCount={stay.children}
            maxAdults={roomType.capacity.maxAdults} maxChildren={roomType.capacity.maxChildren}
            roomCount={roomCount ?? 1} />}
          {availability && <p className="mt-2 text-xs text-hotel-muted">Up to {Math.min(MAX_PUBLIC_HOTEL_ROOMS, availability.availableCount)} rooms available for these dates.</p>}
        </div>}
        <div className={`${compact ? "mt-4" : "mt-5"} grid grid-cols-2 gap-2`}>
          <Link href={href} className={`${hotelOutlineLinkClass} px-2 text-center`}>View details</Link>
          <Link href={bookingHref} aria-disabled={bookDisabled}
            onClick={(event) => { if (bookDisabled) event.preventDefault(); }}
            className={`${hotelPillLinkClass} px-2 text-center ${bookDisabled ? "pointer-events-none opacity-50" : ""}`}>Book now</Link>
        </div>
      </div>
    </article>
  );
}

export function HotelImageGallery({ roomType }: { roomType: PublicHotelRoomType }) {
  const images: PublicHotelImage[] = (roomType.images?.length
    ? roomType.images
    : roomType.coverImage ? [roomType.coverImage] : [])
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 5);
  const [active, setActive] = useState(0);
  const mobileGallery = useRef<HTMLDivElement>(null);
  if (!images.length) return <div className={`${hotelCardClass} grid aspect-[4/3] place-items-center text-hotel-accent`}><BedDouble className="size-16" /></div>;
  const activeIndex = Math.min(active, images.length - 1);

  function updateActive(event: React.UIEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    setActive(Math.round(element.scrollLeft / element.clientWidth));
  }

  function showImage(index: number) {
    setActive(index);
    mobileGallery.current?.children.item(index)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <div ref={mobileGallery} onScroll={updateActive} className={`${hotelCardClass} flex snap-x snap-mandatory overflow-x-auto scroll-smooth md:hidden`}>
          {images.map((image, index) => <div key={image.id} className="relative aspect-[4/3] min-w-full snap-center">
            <LoadingImage src={image.url} alt={`${roomType.name} photo ${index + 1}`} fill sizes="100vw" className="object-cover" />
          </div>)}
        </div>
        <div className={`${hotelCardClass} relative hidden aspect-[4/3] overflow-hidden md:block`}>
          <LoadingImage src={images[activeIndex].url} alt={`${roomType.name} photo ${activeIndex + 1}`} fill sizes="(max-width: 1280px) 60vw, 720px" priority className="object-cover" />
        </div>
        {images.length > 1 && <>
          <button type="button" aria-label="Previous photo" disabled={activeIndex === 0}
            onClick={() => showImage(activeIndex - 1)}
            className="absolute left-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-hotel-border bg-hotel-background/85 text-hotel-foreground shadow-lg transition hover:bg-hotel-background disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <button type="button" aria-label="Next photo" disabled={activeIndex === images.length - 1}
            onClick={() => showImage(activeIndex + 1)}
            className="absolute right-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-hotel-border bg-hotel-background/85 text-hotel-foreground shadow-lg transition hover:bg-hotel-background disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
          <span className="absolute bottom-3 right-3 z-10 rounded-full border border-hotel-border bg-hotel-background/85 px-3 py-1 text-xs font-medium text-hotel-foreground shadow">
            {activeIndex + 1}/{images.length}
          </span>
        </>}
      </div>
      {images.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-5">
        {images.map((image, index) => (
          <button key={image.id} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={activeIndex === index}
            onClick={() => showImage(index)}
            className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl border transition md:w-auto ${activeIndex === index ? "border-hotel-accent ring-1 ring-hotel-accent" : "border-hotel-border"}`}>
            <LoadingImage src={image.url} alt="" fill sizes="96px" className="object-cover" />
          </button>
        ))}
      </div>}
      <p className="sr-only" aria-live="polite">Photo {activeIndex + 1} of {images.length}</p>
    </div>
  );
}

export function HotelPriceSummary({
  rate,
  nights,
  roomCount = 1,
  roomLabel = "Room",
  className = "",
}: {
  rate: string | number;
  nights: number;
  roomCount?: number;
  roomLabel?: string;
  className?: string;
}) {
  const roomTotal = Number(rate) * nights;
  const total = roomTotal * roomCount;
  return (
    <div className={`${hotelCardClass} space-y-3 p-4 ${className}`}>
      <div className="flex justify-between gap-3 text-sm text-hotel-muted">
        <span>{roomLabel} · {formatHotelMoney(rate)} × {nights} {nights === 1 ? "night" : "nights"}</span>
        <span>{formatHotelMoney(roomTotal)}</span>
      </div>
      {roomCount > 1 && <div className="flex justify-between gap-3 text-sm text-hotel-muted">
        <span>{roomCount} rooms</span><span>{formatHotelMoney(total)}</span>
      </div>}
      <div className="flex justify-between gap-3 border-t border-hotel-border pt-3 font-semibold">
        <span>Total for stay</span><span className="text-hotel-accent">{formatHotelMoney(total)}</span>
      </div>
    </div>
  );
}

export function HotelCapacityWarning({
  adults,
  childCount,
  maxAdults,
  maxChildren,
  roomCount,
}: {
  adults: number;
  childCount: number;
  maxAdults: number;
  maxChildren: number;
  roomCount: number;
}) {
  const adultsCapacity = maxAdults * roomCount;
  const childrenCapacity = maxChildren * roomCount;
  const tooMany = adults > adultsCapacity || childCount > childrenCapacity || adults + childCount > adultsCapacity + childrenCapacity;
  return tooMany ? (
    <p role="alert" className="rounded-2xl border border-hotel-danger/70 bg-hotel-danger/10 p-3 text-sm text-hotel-danger">
      These {roomCount} rooms fit up to {adultsCapacity} adults and {childrenCapacity} children. Choose more rooms or adjust your guests.
    </p>
  ) : null;
}

export function HotelPublicError({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: string;
  onRetry?: () => void;
}) {
  return <div className="[&_.text-muted-foreground]:!text-hotel-muted [&_h1]:!text-hotel-foreground">
    <StateMessage title={title} description={error}>
      {onRetry && <Button onClick={onRetry} className="rounded-full bg-[#dbb65f] text-[#120d0a] hover:bg-[#f0ce7d]">Try again</Button>}
    </StateMessage>
  </div>;
}

export function HotelRoomQuantity({
  value,
  max,
  onChange,
  id = "room-count",
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  id?: string;
}) {
  const limit = Math.max(0, Math.min(MAX_PUBLIC_HOTEL_ROOMS, max));
  return (
    <Field label="Number of rooms" htmlFor={id}>
      <Select id={id} value={value} disabled={limit === 0}
        className="border-hotel-border bg-hotel-background text-hotel-foreground"
        onChange={(event) => onChange(Number(event.target.value))}>
        {Array.from({ length: limit }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} {count === 1 ? "room" : "rooms"}</option>)}
      </Select>
    </Field>
  );
}

export function HotelErrorNotice({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return <div role="alert" className="rounded-xl border border-hotel-danger/70 bg-hotel-danger/10 p-3 text-sm text-hotel-danger">
    <p>{children}</p>
    {onRetry && <button type="button" className="mt-2 font-semibold underline underline-offset-2" onClick={onRetry}>Retry availability</button>}
  </div>;
}

export function HotelLinkButton({
  href,
  children,
  outlined = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  outlined?: boolean;
  className?: string;
}) {
  return <Link href={href} className={`${buttonVariants({ variant: "ghost" })} ${outlined ? hotelOutlineLinkClass : hotelPillLinkClass} ${className}`}>{children}</Link>;
}
