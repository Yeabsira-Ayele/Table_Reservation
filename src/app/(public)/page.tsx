import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import type { ReactNode } from "react";
import PublicMenuTabs from "@/components/home/PublicMenuTabs";
import UnifiedLayoutViewer from "@/components/UnifiedLayoutViewer";
import {
  getPublicCategories,
  getPublicChefs,
  getPublicFoodItems,
  getPublicHours,
  getPublicProfile,
  getPublicTestimonials,
  type PublicChef,
  type PublicTestimonial,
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

      <section id="menu" aria-labelledby="menu-heading" className={`${sectionClass} bg-background`}>
        <div className={containerClass}>
          <SectionHeading id="menu-heading" title="Menu" />
          {categoriesResult.failed || foodResult.failed
            ? <InlineFailure section="menu" />
            : <PublicMenuTabs categories={categories ?? []} items={foodItems ?? []} />}
        </div>
      </section>

      <section id="chefs" aria-labelledby="chefs-heading" className={sectionClass}>
        <div className={containerClass}>
          <SectionHeading id="chefs-heading" title="Our chefs" />
          {chefsResult.failed
            ? <InlineFailure section="chef profiles" />
            : chefs?.length ? <PeopleGrid people={chefs} kind="chef" /> : <p className="text-center text-muted-foreground">Chef profiles will appear here when available.</p>}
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
    <section id="testimonials" aria-labelledby="testimonials-heading" className={`${sectionClass} bg-background`}>
      <div className={containerClass}>
        <SectionHeading id="testimonials-heading" title="Guest stories" />
        {result.failed
          ? <InlineFailure section="guest stories" />
          : result.data?.length
            ? <PeopleGrid people={result.data} kind="testimonial" />
            : <p className="text-center text-muted-foreground">Guest stories will appear here when available.</p>}
      </div>
    </section>
  );
}

function TestimonialsFallback() {
  return (
    <section aria-labelledby="testimonials-heading" aria-busy="true" className={`${sectionClass} bg-background`}>
      <div className={containerClass}>
        <SectionHeading id="testimonials-heading" title="Guest stories" />
        <p role="status" className="text-center text-muted-foreground">Loading guest stories…</p>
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

function PeopleGrid(props: { people: PublicChef[]; kind: "chef" } | { people: PublicTestimonial[]; kind: "testimonial" }) {
  const cards = props.kind === "chef"
    ? props.people.map((person) => ({
      id: person.chef_id,
      name: person.name,
      subtitle: person.title,
      description: person.description,
      photoUrl: person.photo_url,
    }))
    : props.people.map((person) => ({
      id: person.testimonial_id,
      name: person.customer_name,
      subtitle: null,
      description: person.description,
      photoUrl: person.photo_url,
    }));
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((person) => (
        <li key={person.id} className="rounded-2xl border border-border bg-card p-5">
          {person.photoUrl && <Image src={person.photoUrl} alt="" width={80} height={80} unoptimized className="mb-4 size-20 rounded-full object-cover" />}
          <h3 className="font-serif text-xl font-semibold">{person.name}</h3>
          {person.subtitle && <p className="mt-1 text-sm text-accent">{person.subtitle}</p>}
          {person.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{person.description}</p>}
        </li>
      ))}
    </ul>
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
