"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Quote, UsersRound, UserRound } from "lucide-react";
import { useState } from "react";
import type { PublicTestimonial } from "@/lib/contentApi";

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
        <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-[#e2b64f]">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-36" />
          <UsersRound className="size-10 fill-current stroke-[#e2b64f] sm:size-12" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-36" />
        </div>
        <h2 id="guest-stories-heading" className="font-serif text-4xl font-semibold tracking-tight text-[#f6f1e8] sm:text-5xl">
          Guest <span className="font-serif italic font-medium text-[#e2b64f]">Stories</span>
        </h2>
        <div className="mt-2 flex items-center justify-center gap-4 text-[#dbcaa7]">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-[#d6a53a]" />
          <p className="font-serif text-lg italic">Real experiences. Genuine words.</p>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-[#d6a53a]" />
        </div>
      </header>

      {failed ? (
        <p role="alert" className="rounded-2xl border border-[#9e762b] bg-[#17140f]/90 p-5 text-center text-[#e2d6c1]">
          Guest stories could not be loaded right now. Please try again later.
        </p>
      ) : testimonials.length ? (
        <>
          <div className="relative px-7 sm:px-10">
            <ul className="grid items-stretch gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {visibleStories.map((person, slot) => (
                <li
                  key={person.testimonial_id}
                  className={`group relative mt-14 flex min-h-[21rem] flex-col items-center rounded-[1.7rem] border border-[#bd8e32] bg-[linear-gradient(145deg,rgba(34,28,19,0.96),rgba(12,11,9,0.98)_72%)] px-5 pb-5 pt-[4.25rem] text-center shadow-[0_16px_38px_rgba(0,0,0,0.4)] transition duration-300 hover:-translate-y-1 hover:border-[#edbd55] hover:shadow-[0_20px_44px_rgba(0,0,0,0.55)] ${slot > 0 ? "hidden sm:flex" : ""} ${slot > 1 ? "hidden lg:flex" : ""} ${visibleStories.length === 1 ? "mx-auto w-full max-w-md" : ""}`}
                >
                  <div className="absolute left-1/2 top-0 z-10 size-28 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[4px] border-[#e0ae42] bg-[#241b0e] p-1 shadow-[0_0_0_3px_rgba(224,174,66,0.16),0_8px_24px_rgba(0,0,0,0.5)]">
                    {person.photo_url ? (
                      <Image
                        src={person.photo_url}
                        alt={`${person.customer_name}'s portrait`}
                        fill
                        sizes="112px"
                        unoptimized
                        className="rounded-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#503719,#1d170e_68%)] text-[#e0ae42]">
                        <UserRound aria-hidden="true" className="size-11 stroke-[1.3]" />
                      </div>
                    )}
                  </div>

                  <Quote aria-hidden="true" className="absolute left-6 top-8 size-8 fill-[#dca638]/25 text-[#e5ad3e]" />
                  <p className="flex-1 whitespace-pre-line pt-3 font-serif text-base italic leading-relaxed text-[#eee7da] sm:text-lg">
                    {person.description}
                  </p>
                  <div aria-hidden="true" className="relative mt-5 h-px w-full max-w-52 bg-gradient-to-r from-transparent via-[#d6a53a] to-transparent">
                    <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#e5b54b] bg-[#21190d]" />
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#f6f1e8]">{person.customer_name}</h3>
                  <svg aria-hidden="true" viewBox="0 0 120 12" className="mt-2 h-3 w-32 text-[#d6a53a]">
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
                  className="absolute left-0 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-[#d7a63b] bg-[#100e0a] text-[#f0bd4b] shadow-lg transition hover:bg-[#d7a63b] hover:text-[#17120a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a08]"
                >
                  <ChevronLeft aria-hidden="true" className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next guest stories"
                  onClick={showNext}
                  className="absolute right-0 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-[#d7a63b] bg-[#100e0a] text-[#f0bd4b] shadow-lg transition hover:bg-[#d7a63b] hover:text-[#17120a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a08]"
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
                  className={`size-3 rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a08] ${index === currentIndex ? "border-[#f0bd4b] bg-[#f0bd4b] shadow-[0_0_10px_rgba(240,189,75,0.6)]" : "border-[#b8892e] bg-transparent hover:bg-[#b8892e]/50"}`}
                />
              ))}
            </nav>
          )}
        </>
      ) : (
        <p className="rounded-2xl border border-[#9e762b] bg-[#17140f]/90 p-5 text-center text-[#d7c7a6]">
          Guest stories will appear here when available.
        </p>
      )}
    </>
  );
}
