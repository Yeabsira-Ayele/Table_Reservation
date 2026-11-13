import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Clock3, MapPinned, Utensils } from "lucide-react";
import { Suspense } from "react";
import PublicMenuTabs from "@/components/home/PublicMenuTabs";
import { ChefGrid } from "@/components/home/ChefGrid";
import { GuestStories } from "@/components/home/GuestStories";
import { ContactSection } from "@/components/home/ContactSection";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { SharedRestaurantViewerSlot } from "@/components/SharedRestaurantViewer";
import {
  getPublicCategories,
  getPublicChefs,
  getPublicFoodItems,
  getPublicHours,
  getPublicProfile,
  getPublicTestimonials,
} from "@/lib/contentApi";
import type { OpeningHour, PublicChef, PublicFoodItem, RestaurantProfile } from "@/lib/contentApi";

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
  const profileResultPromise = loadSection(getPublicProfile());
  const hoursResultPromise = loadSection(getPublicHours());
  const categoriesResultPromise = loadSection(getPublicCategories());
  const foodResultPromise = loadSection(getPublicFoodItems());
  const chefsResultPromise = loadSection(getPublicChefs());
  const profileResult = await profileResultPromise;

  const profile = profileResult.data;
  const restaurantName = profile?.name?.trim() || "Restaurant";

  return (
    <>
      <section id="restaurant" className="premium-section relative isolate min-h-[calc(100svh-4rem)] overflow-hidden border-b border-[#d7ad58]/60">
        <Image
          src={profile?.photo_url || "/images/restaurant-hero.png"}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={90}
          className="absolute inset-0 -z-20 size-full object-cover object-[58%_center]"
        />
        <div className="public-hero-overlay absolute inset-0 -z-10" />

        <div className={`${containerClass} flex min-h-[calc(100svh-4rem)] items-center py-16 md:py-20`}>
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-[var(--premium-accent)]">Reservations</p>
            <h1 className="mt-5 font-serif text-5xl font-semibold leading-[0.94] tracking-[-0.04em] text-[var(--premium-foreground)] sm:text-6xl md:text-7xl lg:text-8xl">
              {restaurantName}
            </h1>
            {profile?.description && <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--premium-muted)] md:text-lg">{profile.description}</p>}
            {profileResult.failed && <p role="status" className="mt-4 text-sm text-[var(--premium-muted)]">Restaurant details are temporarily unavailable.</p>}
            <div className="hero-cta-row mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="hero-cta hero-cta-primary">
                <CalendarDays aria-hidden="true" className="hero-cta-icon" />
                <span aria-hidden="true" className="hero-cta-divider" />
                <span className="hero-cta-label">Book a table</span>
                <span aria-hidden="true" className="hero-cta-arrow-badge">
                  <ArrowRight className="hero-cta-arrow" />
                </span>
              </Link>
              <Link href="/#menu" className="hero-cta hero-cta-secondary">
                <Utensils aria-hidden="true" className="hero-cta-icon" />
                <span aria-hidden="true" className="hero-cta-divider" />
                <span className="hero-cta-label">View menu</span>
                <ArrowRight aria-hidden="true" className="hero-cta-arrow" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="layout-heading" className={`premium-section relative isolate overflow-hidden ${sectionClass}`}>
        <div className={`relative z-10 ${containerClass}`}>
          <header className="mb-9 text-center md:mb-10">
            <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-[#d9a83b]">
              <span className="h-px w-20 bg-gradient-to-r from-transparent to-current sm:w-36" />
              <MapPinned className="size-10 stroke-[1.7]" />
              <span className="h-px w-20 bg-gradient-to-l from-transparent to-current sm:w-36" />
            </div>
            <h2 id="layout-heading" className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
              Explore <span className="font-serif italic font-medium text-[#e2b64f]">the restaurant</span>
            </h2>
            <div className="mt-2 flex items-center justify-center gap-4 text-[#dbcaa7]">
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-[#d6a53a]" />
              <p className="premium-accent font-serif text-lg italic">View our dining room</p>
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-[#d6a53a]" />
            </div>
          </header>
          <div className="h-[420px] overflow-hidden rounded-2xl border border-border bg-card md:h-[560px]">
            <SharedRestaurantViewerSlot />
          </div>
        </div>
      </section>

      <Suspense fallback={<HoursFallback />}>
        <HoursContent result={hoursResultPromise} />
      </Suspense>

      <section id="menu" aria-labelledby="menu-heading" className="premium-section relative isolate scroll-mt-20 overflow-hidden py-14 md:py-20">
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
          <Suspense fallback={<MenuFallback />}>
            <MenuContent categories={categoriesResultPromise} foodItems={foodResultPromise} />
          </Suspense>
        </div>
      </section>

      <section id="chefs" aria-labelledby="chefs-heading" className="premium-section relative isolate scroll-mt-20 overflow-hidden py-14 md:py-20">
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
          <Suspense fallback={<ChefFallback />}>
            <ChefContent result={chefsResultPromise} />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={<TestimonialsFallback />}>
        <TestimonialsSection />
      </Suspense>

      <Suspense fallback={<ContactFallback />}>
        <ContactContent
          profile={profile}
          profileFailed={profileResult.failed}
          hoursResult={hoursResultPromise}
        />
      </Suspense>
    </>
  );
}

async function HoursContent({ result }: { result: Promise<SectionResult<OpeningHour[]>> }) {
  const hours = await result;
  return <HoursSection hours={hours.data} failed={hours.failed} />;
}

async function MenuContent({
  categories,
  foodItems,
}: {
  categories: Promise<SectionResult<Array<{ category_id: number; name: string }>>>;
  foodItems: Promise<SectionResult<PublicFoodItem[]>>;
}) {
  const [categoryResult, foodResult] = await Promise.all([categories, foodItems]);
  return categoryResult.failed || foodResult.failed
    ? <InlineFailure section="menu" />
    : <PublicMenuTabs categories={categoryResult.data ?? []} items={foodResult.data ?? []} />;
}

async function ChefContent({ result }: { result: Promise<SectionResult<PublicChef[]>> }) {
  const chefs = await result;
  return chefs.failed
    ? <p role="alert" className="text-center text-[#e2d6c1]">The chef profiles could not be loaded right now. Please try again later.</p>
    : <ChefGrid chefs={chefs.data ?? []} />;
}

async function ContactContent({
  profile,
  profileFailed,
  hoursResult,
}: {
  profile: RestaurantProfile | null;
  profileFailed: boolean;
  hoursResult: Promise<SectionResult<OpeningHour[]>>;
}) {
  const hours = await hoursResult;
  return (
    <ContactSection
      profile={profile}
      profileFailed={profileFailed}
      hours={hours.data}
      hoursFailed={hours.failed}
    />
  );
}

function HoursFallback() {
  return (
    <section id="hours" aria-busy="true" className="premium-section relative scroll-mt-20 overflow-hidden border-y border-[#d2a64c]/60 py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-8 text-center font-serif text-4xl font-semibold text-[#f6f1e8] sm:text-5xl">Opening Hours</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-16 rounded-[20px]" />)}
        </div>
      </div>
    </section>
  );
}

function MenuFallback() {
  return (
    <div aria-busy="true" className="py-6">
      <div className="mb-7 flex justify-center"><LoadingStatus label="Loading menu" /></div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => <Skeleton key={item} className="h-72 rounded-[2rem]" />)}
      </div>
    </div>
  );
}

function ChefFallback() {
  return (
    <div aria-busy="true" className="py-6">
      <div className="mb-7 flex justify-center"><LoadingStatus label="Loading chef profiles" /></div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => <Skeleton key={item} className="h-72 rounded-[2rem]" />)}
      </div>
    </div>
  );
}

function ContactFallback() {
  return (
    <section id="contact" aria-busy="true" className="premium-section relative isolate scroll-mt-20 overflow-hidden py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex justify-center"><LoadingStatus label="Loading contact information" /></div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-[1.7rem]" />
          <Skeleton className="h-72 rounded-[1.7rem]" />
        </div>
      </div>
    </section>
  );
}

async function TestimonialsSection() {
  const result = await loadSection(getPublicTestimonials());
  return (
    <section id="testimonials" aria-labelledby="guest-stories-heading" className="premium-section relative isolate scroll-mt-20 overflow-hidden py-14 md:py-20">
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
    <section aria-labelledby="guest-stories-loading-heading" aria-busy="true" className="premium-section scroll-mt-20 py-14 md:py-20">
      <div className={containerClass}>
        <h2 id="guest-stories-loading-heading" className="mb-6 text-center font-serif text-4xl font-semibold">Guest Stories</h2>
        <div className="mb-6 flex justify-center"><LoadingStatus label="Loading guest stories" /></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => <Skeleton key={item} className="h-72 rounded-2xl" />)}
        </div>
      </div>
    </section>
  );
}

function InlineFailure({ section }: { section: string }) {
  return <p role="alert" className="text-center text-muted-foreground">The {section} could not be loaded right now. Please try again later.</p>;
}

function HoursSection({ hours, failed }: { hours: OpeningHour[] | null; failed: boolean }) {
  const orderedHours = [...(hours ?? [])].sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <section id="hours" aria-labelledby="hours-heading" className="premium-section relative scroll-mt-20 overflow-hidden border-y border-[#d2a64c]/60 py-14 md:py-20">
      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <header className="mb-10 text-center md:mb-10">
          <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-[#d9a83b]">
            <span className="h-px w-20 bg-gradient-to-r from-transparent to-current sm:w-36" />
            <Clock3 className="size-10 stroke-[1.7]" />
            <span className="h-px w-20 bg-gradient-to-l from-transparent to-current sm:w-36" />
          </div>
          <h2 id="hours-heading" className="font-serif text-4xl font-semibold tracking-tight text-[#f6f1e8] sm:text-5xl">
            Opening <span className="font-serif italic font-medium text-[#e2b64f]">Hours</span>
          </h2>
          <div className="mt-2 flex items-center justify-center gap-4 text-[#dbcaa7]">
            <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-[#d6a53a]" />
            <p className="premium-accent font-serif text-lg italic">Always here to serve you</p>
            <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-[#d6a53a]" />
          </div>
        </header>

        {failed ? (
          <InlineFailure section="opening hours" />
        ) : (
          <div className="premium-card mx-auto max-w-5xl rounded-[28px] border border-[#d2a64c] p-4 shadow-[0_0_0_1px_rgba(210,166,76,0.22),0_0_30px_rgba(210,166,76,0.08)] md:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {orderedHours.map((day) => {
                const dayName = DAYS[day.day_of_week] ?? `Day ${day.day_of_week}`;
                const timeText = day.is_closed ? "Closed" : `${day.open_time} – ${day.close_time}`;

                return (
                  <div
                    key={day.day_of_week}
                    className="premium-card flex items-center justify-between gap-3 rounded-[20px] border border-[#d2a64c] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] md:px-5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d2a64c] bg-card text-[#d2a64c] shadow-[0_0_0_1px_rgba(210,166,76,0.16)]">
                        <CalendarDays className="h-5 w-5" strokeWidth={2.2} />
                      </div>
                      <span className="truncate text-xl font-medium text-[var(--premium-foreground)] md:text-2xl">{dayName}</span>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-[#d2a64c] bg-[#d7ad58] px-4 py-2 text-sm font-semibold text-[#100e0e] shadow-[0_0_18px_rgba(215,173,88,0.18)] md:text-base">
                      <Clock3 className="h-4 w-4 md:h-5 md:w-5" strokeWidth={2.2} />
                      <span>{timeText}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {!orderedHours.length && (
              <div className="py-6 text-center text-[var(--premium-muted)]">Opening hours have not been posted.</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

