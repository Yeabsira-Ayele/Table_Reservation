import Link from "next/link";
import Image from "next/image";
import { CalendarDays, Clock3 } from "lucide-react";
import { Suspense } from "react";
import PublicMenuTabs from "@/components/home/PublicMenuTabs";
import { ChefGrid } from "@/components/home/ChefGrid";
import { GuestStories } from "@/components/home/GuestStories";
import { ContactSection } from "@/components/home/ContactSection";
import UnifiedLayoutViewer from "@/components/UnifiedLayoutViewer";
import {
  getPublicCategories,
  getPublicChefs,
  getPublicFoodItems,
  getPublicHours,
  getPublicProfile,
  getPublicTestimonials,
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
      <section id="restaurant" className="relative isolate overflow-hidden border-b border-[#d7ad58]/60 bg-[#050606]">
        {profile?.photo_url && (
          <Image
            src={profile.photo_url}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="absolute inset-0 -z-20 size-full object-cover opacity-75"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(18,14,9,0.15),rgba(5,6,6,0.88)_58%,rgba(5,6,6,0.96))]" />
        <div className="absolute inset-x-4 top-6 mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-[#d7ad58] to-transparent md:top-8" />
        <div className="absolute inset-x-4 bottom-6 mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-[#d7ad58] to-transparent md:bottom-8" />

        <div className={`${containerClass} flex min-h-[440px] items-center py-16 md:min-h-[580px]`}>
          <div className="relative w-full max-w-4xl rounded-[2rem] border border-[#d7ad58]/70 bg-[#0a0a0a]/70 p-6 shadow-[0_0_0_1px_rgba(215,173,88,0.18),0_30px_60px_rgba(0,0,0,0.35)] backdrop-blur-[2px] md:p-8 lg:p-10">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#f3cf79] to-transparent" />
            <div className="absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-[#f3cf79] to-transparent" />

            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-[#d7ad58]">Reservations</p>
              <h1 className="mt-4 font-serif text-5xl font-semibold leading-[0.96] tracking-[-0.04em] text-[#f7f1e8] md:text-7xl">
                {restaurantName}
              </h1>
              {profile?.description && <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e7dcc8] md:text-lg">{profile.description}</p>}
              {profileResult.failed && <p role="status" className="mt-4 text-sm text-[#d7d0c4]">Restaurant details are temporarily unavailable.</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className="inline-flex min-h-11 items-center rounded-full border border-[#d7ad58] bg-[#d7ad58] px-6 font-medium text-[#1a140d] shadow-[0_0_24px_rgba(215,173,88,0.25)] transition hover:bg-[#e9bf6a]">Book a table</Link>
                <Link href="/#menu" className="inline-flex min-h-11 items-center rounded-full border border-[#d7ad58]/80 bg-[#0e0d0b]/80 px-6 font-medium text-[#f5ebdd] transition hover:border-[#f3cf79] hover:text-[#f5ebdd]">View menu</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(profile?.description || profileResult.failed) && (
        <section aria-labelledby="restaurant-heading" className="scroll-mt-20 bg-[#0b0908] py-14 text-[#f3efe8] md:py-20">
          <div className={`${containerClass} max-w-3xl text-center`}>
            <div className="mb-4 flex items-center justify-center gap-4 text-[#d7ad58]">
              <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#d7ad58]" />
              <span className="text-xs font-medium uppercase tracking-[0.32em]">About</span>
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#d7ad58]" />
            </div>
            <h2 id="restaurant-heading" className="font-serif text-3xl font-semibold tracking-tight md:text-5xl">About {restaurantName}</h2>
            {profile?.description
              ? <p className="mt-5 whitespace-pre-line leading-relaxed text-[#dcd2c3]">{profile.description}</p>
              : <p role="alert" className="mt-4 text-[#dcd2c3]">Restaurant information is temporarily unavailable.</p>}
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

      <ContactSection
        profile={profile}
        profileFailed={profileResult.failed}
        hours={hours}
        hoursFailed={hoursResult.failed}
      />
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

function InlineFailure({ section }: { section: string }) {
  return <p role="alert" className="text-center text-muted-foreground">The {section} could not be loaded right now. Please try again later.</p>;
}

function HoursSection({ hours, failed }: { hours: OpeningHour[] | null; failed: boolean }) {
  const orderedHours = [...(hours ?? [])].sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <section id="hours" aria-labelledby="hours-heading" className="relative scroll-mt-20 overflow-hidden border-y border-[#d2a64c]/60 bg-[#050606] py-14 text-[#f6f1eb] md:py-20">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,168,81,0.12),transparent_40%),linear-gradient(180deg,rgba(0,0,0,0.85),rgba(0,0,0,0.95))]" />
      <div className="absolute inset-x-0 top-8 mx-auto h-px w-[85%] max-w-5xl bg-[#d2a64c]/70" />
      <div className="absolute inset-x-0 bottom-10 mx-auto h-px w-[85%] max-w-5xl bg-[#d2a64c]/70" />

      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <div className="mb-10 flex flex-col items-center justify-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#d2a64c] bg-[#0b0b0c] shadow-[0_0_0_2px_rgba(210,166,76,0.15)]">
            <Clock3 className="h-9 w-9 text-[#d2a64c]" strokeWidth={2.2} />
          </div>
          <h2 id="hours-heading" className="font-serif text-5xl font-semibold tracking-tight text-[#f6f1eb] md:text-7xl">
            Opening <span className="italic text-[#f6f1eb]">Hours</span>
          </h2>
          <p className="mt-5 text-lg italic text-[#d2a64c] md:text-2xl">Always here to serve you</p>
        </div>

        {failed ? (
          <InlineFailure section="opening hours" />
        ) : (
          <div className="mx-auto max-w-5xl rounded-[28px] border border-[#d2a64c] bg-[#090909]/90 p-4 shadow-[0_0_0_1px_rgba(210,166,76,0.22),0_0_30px_rgba(210,166,76,0.08)] md:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {orderedHours.map((day) => {
                const dayName = DAYS[day.day_of_week] ?? `Day ${day.day_of_week}`;
                const timeText = day.is_closed ? "Closed" : `${day.open_time} – ${day.close_time}`;

                return (
                  <div
                    key={day.day_of_week}
                    className="flex items-center justify-between gap-3 rounded-[20px] border border-[#d2a64c] bg-[#0a0a0a] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] md:px-5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d2a64c] bg-[#0f0f10] text-[#d2a64c] shadow-[0_0_0_1px_rgba(210,166,76,0.16)]">
                        <CalendarDays className="h-5 w-5" strokeWidth={2.2} />
                      </div>
                      <span className="truncate text-xl font-medium text-[#f5f0ea] md:text-2xl">{dayName}</span>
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
              <div className="py-6 text-center text-[#d6d1c8]">Opening hours have not been posted.</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

