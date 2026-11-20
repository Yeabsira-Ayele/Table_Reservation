"use client";

import { ChevronLeft, ChevronRight, Quote, UsersRound, UserRound } from "lucide-react";
import { useState } from "react";
import type { PublicTestimonial } from "@/lib/contentApi";
import { LoadingImage } from "@/components/ui/loading-image";

type GuestStoriesProps = {
  testimonials: PublicTestimonial[];
  failed: boolean;
};

export function GuestStories({ testimonials, failed }: GuestStoriesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentIndex = testimonials.length ? activeIndex % testimonials.length : 0;
  const visibleStories = testimonials.length
    ? Array.from({ length: Math.min(3, testimonials.length) }, (_, slot) => testimonials[(currentIndex + slot) % testimonials.length])
    : [];

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + testimonials.length) % testimonials.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % testimonials.length);
  }

  return (
    <>
      <header className="mb-10 text-center md:mb-12">
        <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-premium-accent">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-36" />
          <UsersRound className="size-10 fill-current stroke-current sm:size-12" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-36" />
        </div>
        <h2 id="guest-stories-heading" className="font-serif text-4xl font-semibold tracking-tight text-premium-foreground sm:text-5xl">
          Guest <span className="font-serif italic font-medium text-premium-accent">Stories</span>
        </h2>
        <div className="mt-2 flex items-center justify-center gap-4 text-premium-muted">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-premium-accent" />
          <p className="premium-accent font-serif text-lg italic">Real experiences. Genuine words.</p>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-premium-accent" />
        </div>
      </header>

      {failed ? (
        <p role="alert" className="premium-card rounded-2xl border p-5 text-center">
          Guest stories could not be loaded right now. Please try again later.
        </p>
      ) : testimonials.length ? (
        <>
          <div className="relative px-6 sm:px-8">
            <ul key={currentIndex} className="content-transition grid min-w-0 items-stretch gap-x-4 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
              {visibleStories.map((person, slot) => (
                <li
                  key={person.testimonial_id}
                  className={`premium-card group relative mt-14 flex min-h-[21rem] min-w-0 flex-col items-center rounded-[1.7rem] border px-4 pb-5 pt-[4.25rem] text-center shadow-[0_16px_38px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:border-premium-accent hover:shadow-[0_20px_44px_rgba(0,0,0,0.35)] sm:px-5 ${slot > 0 ? "hidden md:flex" : ""} ${slot > 1 ? "hidden lg:flex" : ""} ${visibleStories.length === 1 ? "mx-auto w-full max-w-md" : ""}`}
                >
                  <div className="absolute left-1/2 top-0 z-10 size-28 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[4px] border-premium-border bg-premium-background p-1 shadow-[0_0_0_3px_rgba(224,174,66,0.16),0_8px_24px_rgba(0,0,0,0.5)]">
                    {person.photo_url ? (
                      <LoadingImage
                        src={person.photo_url}
                        alt={`${person.customer_name}'s portrait`}
                        fill
                        sizes="112px"
                        className="rounded-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="premium-image-placeholder grid h-full w-full place-items-center rounded-full">
                        <UserRound aria-hidden="true" className="size-11 stroke-[1.3]" />
                      </div>
                    )}
                  </div>

                  <Quote aria-hidden="true" className="absolute left-6 top-8 size-8 fill-premium-accent/25 text-premium-accent" />
                  <p className="flex-1 break-words whitespace-pre-line pt-3 font-serif text-base italic leading-relaxed sm:text-lg">
                    {person.description}
                  </p>
                  <div aria-hidden="true" className="relative mt-5 h-px w-full max-w-52 bg-gradient-to-r from-transparent via-premium-accent to-transparent">
                    <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-premium-accent bg-premium-background" />
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold">{person.customer_name}</h3>
                  <svg aria-hidden="true" viewBox="0 0 120 12" className="mt-2 h-3 w-32 text-premium-accent">
                    <path d="M0 6h44m32 0h44M48 6l4-3 4 3-4 3zM72 6l-4-3-4 3 4 3zM60 1l4 5-4 5-4-5z" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </li>
              ))}
            </ul>

            {testimonials.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous guest stories"
                  onClick={showPrevious}
                  className="absolute left-0 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent shadow-lg transition hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent focus-visible:ring-offset-2 focus-visible:ring-offset-premium-background"
                >
                  <ChevronLeft aria-hidden="true" className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next guest stories"
                  onClick={showNext}
                  className="absolute right-0 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent shadow-lg transition hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent focus-visible:ring-offset-2 focus-visible:ring-offset-premium-background"
                >
                  <ChevronRight aria-hidden="true" className="size-6" />
                </button>
              </>
            )}
          </div>

          {testimonials.length > 1 && (
            <nav aria-label="Guest story pages" className="mt-8 flex justify-center gap-3">
              {testimonials.map((person, index) => (
                <button
                  key={person.testimonial_id}
                  type="button"
                  aria-label={`Show stories starting with ${person.customer_name}`}
                  aria-current={index === currentIndex ? "true" : undefined}
                  onClick={() => setActiveIndex(index)}
                  className={`size-3 rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent focus-visible:ring-offset-2 focus-visible:ring-offset-premium-background ${index === currentIndex ? "border-premium-accent bg-premium-accent shadow-[0_0_10px_rgba(240,189,75,0.6)]" : "border-premium-border bg-transparent hover:bg-premium-border/50"}`}
                />
              ))}
            </nav>
          )}
        </>
      ) : (
        <p className="premium-card rounded-2xl border p-5 text-center">
          Guest stories will appear here when available.
        </p>
      )}
    </>
  );
}
