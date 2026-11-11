import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import type { ReactNode } from "react";
import PublicMenuTabs from "@/components/home/PublicMenuTabs";
import { ChefGrid } from "@/components/home/ChefGrid";
import { GuestStories } from "@/components/home/GuestStories";
import UnifiedLayoutViewer from "@/components/UnifiedLayoutViewer";
import {
  getPublicCategories,
  getPublicChefs,
  getPublicFoodItems,
  getPublicHours,
  getPublicProfile,
  getPublicTestimonials,
  type RestaurantProfile,
} from "@/lib/contentApi";
import type { OpeningHour } from "@/lib/contentApi";

type SectionResult<T> = { data: T | null; failed: boolean };

async function loadSection<T>(request: Promise<T>): Promise<SectionResult<T>> {
  try {
    return { data: await request, failed: false };
  } catch {
    return { data: null, failed: true };
  }
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const sectionClass = "scroll-mt-20 py-14 md:py-20";
const containerClass = "mx-auto max-w-6xl px-4";

export default async function HomePage() {
  const [profileResult, hoursResult, categoriesResult, foodResult, chefsResult] =
    await Promise.all([
      loadSection(getPublicProfile()),
      loadSection(getPublicHours()),
      loadSection(getPublicCategories()),
      loadSection(getPublicFoodItems()),
      loadSection(getPublicChefs()),
    ]);

  const profile = profileResult.data;
  const restaurantName = profile?.name?.trim() || "Restaurant";
  const hours = hoursResult.data;
  const categories = categoriesResult.data;
  const foodItems = foodResult.data;
  const chefs = chefsResult.data;

  return (
    <>
      <section id="restaurant" className="relative isolate overflow-hidden border-b border-border bg-background">
        {profile?.photo_url && (
          <Image
            src={profile.photo_url}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="absolute inset-0 -z-20 size-full object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/95 via-background/80 to-background/35" />
        <div className={`${containerClass} flex min-h-[440px] items-center py-16 md:min-h-[560px]`}>
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-accent">Reservations</p>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight md:text-7xl">{restaurantName}</h1>
            {profile?.description && <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{profile.description}</p>}
            {profileResult.failed && <p role="status" className="mt-4 text-sm text-muted-foreground">Restaurant details are temporarily unavailable.</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="inline-flex min-h-11 items-center rounded-md bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90">Book a table</Link>
              <Link href="/#menu" className="inline-flex min-h-11 items-center rounded-md border border-border bg-background/80 px-6 font-medium hover:bg-background">View menu</Link>
            </div>
          </div>
        </div>
      </section>

      {(profile?.description || profileResult.failed) && (
        <section aria-labelledby="restaurant-heading" className={sectionClass}>
          <div className={`${containerClass} max-w-3xl text-center`}>
            <h2 id="restaurant-heading" className="font-serif text-3xl font-semibold md:text-4xl">About {restaurantName}</h2>
            {profile?.description
              ? <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">{profile.description}</p>
              : <p role="alert" className="mt-4 text-muted-foreground">Restaurant information is temporarily unavailable.</p>}
          </div>
        </section>
      )}

      <section aria-labelledby="layout-heading" className={`${sectionClass} bg-background`}>
        <div className={containerClass}>
          <div className="mb-7 text-center">
            <h2 id="layout-heading" className="font-serif text-3xl font-semibold md:text-4xl">Explore the restaurant</h2>
            <p className="mt-2 text-muted-foreground">View the published dining room layout.</p>
          </div>
          <div className="h-[420px] overflow-hidden rounded-2xl border border-border bg-card md:h-[560px]">
            <UnifiedLayoutViewer />
          </div>
        </div>
      </section>

      <HoursSection hours={hours} failed={hoursResult.failed} />

      <section id="menu" aria-labelledby="menu-heading" className="relative isolate scroll-mt-20 overflow-hidden bg-[#0b0a08] py-14 text-[#f4efe6] md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(197,151,54,0.13),transparent_48%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.28),transparent_65%)]" />
        <svg aria-hidden="true" viewBox="0 0 240 240" className="pointer-events-none absolute -left-12 -top-14 hidden w-64 text-[#b58a36]/30 sm:block">
          <path d="M-8 178C54 138 61 74 164 5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M27 150C7 116 11 89 13 70C34 84 47 103 43 135M54 119C43 79 53 53 61 35C79 57 86 79 73 107M85 88C79 52 95 26 107 10C119 35 118 57 103 80M5 165C-12 137-11 116-8 100C10 115 20 132 18 153" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 280 230" className="pointer-events-none absolute -right-10 -top-12 hidden w-72 text-[#d8a83d]/35 sm:block">
          <path d="M26-30C89 53 151-3 238 26C182 78 223 122 285 157" fill="none" stroke="currentColor" strokeWidth="9" />
          <path d="M280 0C218 30 193 82 182 151" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M239 36C218 24 204 15 195 2M219 56C194 45 178 31 169 16M202 81C176 68 163 52 155 36M192 109C168 94 156 78 150 62M187 137C165 123 154 108 150 92" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 240 220" className="pointer-events-none absolute -bottom-12 -right-8 hidden w-64 rotate-12 text-[#b58a36]/30 sm:block">
          <path d="M248 28C170 58 128 117 44 214" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M207 58C225 92 218 123 215 145C194 129 181 109 188 78M177 85C186 126 172 152 162 170C146 146 141 123 157 97M145 116C148 154 129 179 115 195C106 169 109 147 126 123M229 45C245 73 242 95 238 111C222 94 214 77 218 57" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <div className={`relative z-10 ${containerClass} max-w-7xl`}>
          {categoriesResult.failed || foodResult.failed
            ? <InlineFailure section="menu" />
            : <PublicMenuTabs categories={categories ?? []} items={foodItems ?? []} />}
        </div>
      </section>

      <section id="chefs" aria-labelledby="chefs-heading" className="relative isolate scroll-mt-20 overflow-hidden bg-[#0b0a08] py-14 text-[#f4efe6] md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(197,151,54,0.12),transparent_48%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.28),transparent_65%)]" />
        <svg aria-hidden="true" viewBox="0 0 240 240" className="pointer-events-none absolute -left-12 -top-14 hidden w-64 text-[#b58a36]/30 sm:block">
          <path d="M-8 178C54 138 61 74 164 5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M27 150C7 116 11 89 13 70C34 84 47 103 43 135M54 119C43 79 53 53 61 35C79 57 86 79 73 107M85 88C79 52 95 26 107 10C119 35 118 57 103 80M5 165C-12 137-11 116-8 100C10 115 20 132 18 153" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 280 230" className="pointer-events-none absolute -right-10 -top-12 hidden w-72 text-[#d8a83d]/35 sm:block">
          <path d="M26-30C89 53 151-3 238 26C182 78 223 122 285 157" fill="none" stroke="currentColor" strokeWidth="9" />
          <path d="M280 0C218 30 193 82 182 151" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M239 36C218 24 204 15 195 2M219 56C194 45 178 31 169 16M202 81C176 68 163 52 155 36M192 109C168 94 156 78 150 62M187 137C165 123 154 108 150 92" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className={`relative z-10 ${containerClass} max-w-7xl`}>
          {chefsResult.failed
            ? <p role="alert" className="text-center text-[#e2d6c1]">The chef profiles could not be loaded right now. Please try again later.</p>
            : <ChefGrid chefs={chefs ?? []} />}
        </div>
      </section>

      <Suspense fallback={<TestimonialsFallback />}>
        <TestimonialsSection />
      </Suspense>

      <section id="contact" aria-labelledby="contact-heading" className={sectionClass}>
        <div className={`${containerClass} max-w-3xl`}>
          <SectionHeading id="contact-heading" title="Contact" />
          {profileResult.failed
            ? <InlineFailure section="contact details" />
            : <ContactDetails profile={profile} hours={hours} hoursFailed={hoursResult.failed} />}
        </div>
      </section>
    </>
  );
}

async function TestimonialsSection() {
  const result = await loadSection(getPublicTestimonials());
  return (
    <section id="testimonials" aria-labelledby="guest-stories-heading" className="relative isolate scroll-mt-20 overflow-hidden bg-[#0b0a08] py-14 text-[#f4efe6] md:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(197,151,54,0.12),transparent_48%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.3),transparent_65%)]" />
      <svg aria-hidden="true" viewBox="0 0 240 240" className="pointer-events-none absolute -left-12 -top-14 hidden w-64 text-[#b58a36]/30 sm:block">
        <path d="M-8 178C54 138 61 74 164 5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M27 150C7 116 11 89 13 70C34 84 47 103 43 135M54 119C43 79 53 53 61 35C79 57 86 79 73 107M85 88C79 52 95 26 107 10C119 35 118 57 103 80M5 165C-12 137-11 116-8 100C10 115 20 132 18 153" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 280 230" className="pointer-events-none absolute -right-10 -top-12 hidden w-72 text-[#d8a83d]/35 sm:block">
        <path d="M26-30C89 53 151-3 238 26C182 78 223 122 285 157" fill="none" stroke="currentColor" strokeWidth="9" />
        <path d="M280 0C218 30 193 82 182 151M239 36C218 24 204 15 195 2M219 56C194 45 178 31 169 16M202 81C176 68 163 52 155 36M192 109C168 94 156 78 150 62M187 137C165 123 154 108 150 92" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div className={`relative z-10 ${containerClass} max-w-7xl`}>
        <GuestStories testimonials={result.data ?? []} failed={result.failed} />
      </div>
    </section>
  );
}

function TestimonialsFallback() {
  return (
    <section aria-labelledby="guest-stories-loading-heading" aria-busy="true" className="scroll-mt-20 bg-[#0b0a08] py-14 text-[#f4efe6] md:py-20">
      <div className={containerClass}>
        <h2 id="guest-stories-loading-heading" className="text-center font-serif text-4xl font-semibold text-[#f6f1e8]">Guest Stories</h2>
        <p role="status" className="mt-5 text-center text-[#d7c7a6]">Loading guest stories…</p>
      </div>
    </section>
  );
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return <h2 id={id} className="mb-7 text-center font-serif text-3xl font-semibold md:text-4xl">{title}</h2>;
}

function InlineFailure({ section }: { section: string }) {
  return <p role="alert" className="text-center text-muted-foreground">The {section} could not be loaded right now. Please try again later.</p>;
}

function HoursSection({ hours, failed }: { hours: OpeningHour[] | null; failed: boolean }) {
  const orderedHours = [...(hours ?? [])].sort((a, b) => a.day_of_week - b.day_of_week);
  return (
    <section id="hours" aria-labelledby="hours-heading" className={sectionClass}>
      <div className={`${containerClass} max-w-2xl`}>
        <SectionHeading id="hours-heading" title="Opening hours" />
        {failed
          ? <InlineFailure section="opening hours" />
          : <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
            {orderedHours.map((day) => (
              <li key={day.day_of_week} className="flex items-center justify-between gap-4 py-4">
                <span>{DAYS[day.day_of_week] ?? `Day ${day.day_of_week}`}</span>
                <span className="text-right text-muted-foreground">{day.is_closed ? "Closed" : `${day.open_time} – ${day.close_time}`}</span>
              </li>
            ))}
            {!orderedHours.length && <li className="py-4 text-center text-muted-foreground">Opening hours have not been posted.</li>}
          </ul>}
      </div>
    </section>
  );
}

function ContactDetails({ profile, hours, hoursFailed }: { profile: RestaurantProfile | null; hours: OpeningHour[] | null; hoursFailed: boolean }) {
  if (!profile) return <p className="text-center text-muted-foreground">Contact details have not been added yet.</p>;
  const mapQuery = profile.latitude != null && profile.longitude != null
    ? `${profile.latitude},${profile.longitude}`
    : profile.address;
  const mapHref = mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}` : null;

  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {profile.address && <ContactValue label="Address">{mapHref ? <a href={mapHref} target="_blank" rel="noreferrer" className="underline underline-offset-4">{profile.address}</a> : profile.address}</ContactValue>}
      {profile.phone && <ContactValue label="Phone"><a href={`tel:${profile.phone}`} className="underline underline-offset-4">{profile.phone}</a></ContactValue>}
      {profile.email && <ContactValue label="Email"><a href={`mailto:${profile.email}`} className="underline underline-offset-4">{profile.email}</a></ContactValue>}
      <ContactValue label="Opening hours">
        {hoursFailed ? "Temporarily unavailable" : hours?.length ? "See opening hours above" : "Not posted"}
      </ContactValue>
    </dl>
  );
}

function ContactValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <dt className="font-medium">{label}</dt>
      <dd className="mt-1 break-words text-sm text-muted-foreground">{children}</dd>
    </div>
  );
}
