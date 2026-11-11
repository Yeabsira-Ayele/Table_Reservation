"use client";

import Link from "next/link";
import {
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  UserRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type { OpeningHour, RestaurantProfile } from "@/lib/contentApi";

type ContactSectionProps = {
  profile: RestaurantProfile | null;
  profileFailed: boolean;
  hours: OpeningHour[] | null;
  hoursFailed: boolean;
};

export function ContactSection({ profile, profileFailed, hours, hoursFailed }: ContactSectionProps) {
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const mapQuery = profile?.latitude != null && profile.longitude != null
    ? `${profile.latitude},${profile.longitude}`
    : profile?.address;
  const mapHref = mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}` : null;
  const mapEmbedHref = mapQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed` : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setNotice({ type: "error", text: "Please complete all fields before sending." });
      return;
    }

    if (!profile?.email) {
      setNotice({ type: "error", text: "The restaurant has not configured a contact email yet." });
      return;
    }

    const subject = `Website enquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice({ type: "success", text: "Your email app should open with the message ready to send." });
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#0b0a08] py-14 text-[#f4efe6] md:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(197,151,54,0.12),transparent_48%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.3),transparent_65%)]" />
      <svg aria-hidden="true" viewBox="0 0 240 240" className="pointer-events-none absolute -left-12 -top-14 hidden w-64 text-[#b58a36]/30 sm:block">
        <path d="M-8 178C54 138 61 74 164 5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M27 150C7 116 11 89 13 70C34 84 47 103 43 135M54 119C43 79 53 53 61 35C79 57 86 79 73 107M85 88C79 52 95 26 107 10C119 35 118 57 103 80M5 165C-12 137-11 116-8 100C10 115 20 132 18 153" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 280 230" className="pointer-events-none absolute -right-10 -top-12 hidden w-72 text-[#d8a83d]/35 sm:block">
        <path d="M26-30C89 53 151-3 238 26C182 78 223 122 285 157" fill="none" stroke="currentColor" strokeWidth="9" />
        <path d="M280 0C218 30 193 82 182 151M239 36C218 24 204 15 195 2M219 56C194 45 178 31 169 16M202 81C176 68 163 52 155 36M192 109C168 94 156 78 150 62M187 137C165 123 154 108 150 92" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <header className="mb-9 text-center md:mb-12">
          <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-[#e2b64f]">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-36" />
            <MapPin className="size-11 fill-current stroke-[#e2b64f]" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-36" />
          </div>
          <h2 id="contact-heading" className="font-serif text-4xl font-semibold tracking-tight text-[#f6f1e8] sm:text-5xl">
            <span className="italic font-medium text-[#e2b64f]">Contact</span>
          </h2>
          <p className="mt-1 font-serif text-lg italic text-[#dbcaa7]">We&apos;d love to hear from you</p>
          <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-[#d0c8bb] sm:text-base">
            Visit us, call us, or send us a message. We&apos;re here to make your dining experience special.
          </p>
        </header>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <article className="group relative isolate col-span-full overflow-hidden rounded-[1.7rem] border border-[#bd8e32] bg-[linear-gradient(145deg,rgba(34,28,19,0.96),rgba(12,11,9,0.98)_72%)] p-4 shadow-[0_16px_38px_rgba(0,0,0,0.4)] transition hover:border-[#edbd55] sm:p-5">
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f2bf4e] to-transparent shadow-[0_0_12px_#f2bf4e]" />
              <div className="grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center">
                <div className="flex items-start gap-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full border border-[#d7a63b] bg-[#17130b] text-[#edbd55] shadow-[0_0_0_3px_rgba(215,166,59,0.12)]">
                    <MapPin aria-hidden="true" className="size-7" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold text-[#f6f1e8]">Our Location</h3>
                    {profileFailed ? (
                      <p role="alert" className="mt-1 text-sm text-[#d0c8bb]">Location details could not be loaded.</p>
                    ) : profile?.address ? (
                      <p className="mt-1 text-sm leading-relaxed text-[#d0c8bb]">{profile.address}</p>
                    ) : (
                      <p className="mt-1 text-sm text-[#d0c8bb]">Location details have not been added yet.</p>
                    )}
                  </div>
                </div>
                <div className="relative min-h-40 overflow-hidden rounded-xl border border-[#92702b] bg-[radial-gradient(circle_at_20%_30%,rgba(214,165,58,0.2),transparent_30%),linear-gradient(135deg,#242118,#100f0c)] sm:min-h-44">
                  {mapEmbedHref ? (
                    <>
                      <iframe
                        title="Map showing the restaurant location"
                        src={mapEmbedHref}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="absolute inset-0 size-full border-0"
                      />
                      {mapHref && (
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-[#0d0c09]/95 px-3 py-2 text-xs font-medium text-[#f3c052] shadow-lg transition hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b]"
                        >
                          View on Google Maps
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </>
                  ) : (
                    <div className="grid h-full min-h-40 place-items-center px-4 text-center text-sm text-[#d0c8bb]">
                      Map location is not available yet.
                    </div>
                  )}
                </div>
              </div>
            </article>

            {profile?.phone && (
              <a
                href={`tel:${profile.phone}`}
                className="group flex min-h-24 items-center gap-4 rounded-[1.4rem] border border-[#bd8e32] bg-[linear-gradient(145deg,rgba(34,28,19,0.96),rgba(12,11,9,0.98)_72%)] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:border-[#edbd55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-[#d7a63b] bg-[#17130b] text-[#edbd55]">
                  <Phone aria-hidden="true" className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-lg font-semibold text-[#f6f1e8]">Call Us</span>
                  <span className="block break-words text-sm text-[#d0c8bb]">{profile.phone}</span>
                </span>
              </a>
            )}

            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="group flex min-h-24 items-center gap-4 rounded-[1.4rem] border border-[#bd8e32] bg-[linear-gradient(145deg,rgba(34,28,19,0.96),rgba(12,11,9,0.98)_72%)] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:border-[#edbd55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0bd4b]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-[#d7a63b] bg-[#17130b] text-[#edbd55]">
                  <Mail aria-hidden="true" className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-lg font-semibold text-[#f6f1e8]">Email Us</span>
                  <span className="block break-all text-sm text-[#d0c8bb]">{profile.email}</span>
                </span>
              </a>
            )}

            <div className="col-span-full flex items-center gap-3 rounded-xl border border-[#8e6e2d]/70 bg-[#17140f]/80 px-4 py-3 text-sm text-[#d0c8bb]">
              <Clock3 aria-hidden="true" className="size-5 shrink-0 text-[#e2b64f]" />
              <span>
                {hoursFailed
                  ? "Opening hours are temporarily unavailable."
                  : hours?.length
                    ? "Check our weekly schedule for today’s opening hours."
                    : "Opening hours have not been posted yet."}
              </span>
              {!hoursFailed && !!hours?.length && (
                <Link href="#hours" className="ml-auto shrink-0 font-medium text-[#e2b64f] underline underline-offset-4 hover:text-[#f3c052]">
                  View hours
                </Link>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden rounded-[1.7rem] border border-[#bd8e32] bg-[linear-gradient(145deg,rgba(34,28,19,0.97),rgba(12,11,9,0.99)_72%)] p-5 shadow-[0_18px_42px_rgba(0,0,0,0.45)] sm:p-7"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#f2bf4e] to-transparent shadow-[0_0_14px_#f2bf4e]" />
            <div className="mb-5 flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-[#d7a63b] bg-[#17130b] text-[#edbd55]">
                <MessageCircle aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#f6f1e8]">Send Us a Message</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#d0c8bb]">Your feedback and inquiries are important to us.</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="relative block">
                <span className="sr-only">Your name</span>
                <UserRound aria-hidden="true" className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#e2b64f]" />
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  required
                  placeholder="Your Name"
                  className="h-12 w-full rounded-xl border border-[#a9802e] bg-[#211b12] pl-12 pr-4 text-sm text-[#f6f1e8] outline-none transition placeholder:text-[#b9b0a2] focus:border-[#edbd55] focus:ring-2 focus:ring-[#d7a63b]/25"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Your email</span>
                <Mail aria-hidden="true" className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#e2b64f]" />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  placeholder="Your Email"
                  className="h-12 w-full rounded-xl border border-[#a9802e] bg-[#211b12] pl-12 pr-4 text-sm text-[#f6f1e8] outline-none transition placeholder:text-[#b9b0a2] focus:border-[#edbd55] focus:ring-2 focus:ring-[#d7a63b]/25"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Your message</span>
                <MessageCircle aria-hidden="true" className="absolute left-4 top-4 size-5 text-[#e2b64f]" />
                <textarea
                  name="message"
                  rows={4}
                  maxLength={2000}
                  required
                  placeholder="Your Message..."
                  className="w-full resize-y rounded-xl border border-[#a9802e] bg-[#211b12] py-3 pl-12 pr-4 text-sm text-[#f6f1e8] outline-none transition placeholder:text-[#b9b0a2] focus:border-[#edbd55] focus:ring-2 focus:ring-[#d7a63b]/25"
                />
              </label>
            </div>

            {!profile?.email && (
              <p className="mt-3 text-sm text-[#e6c77e]">
                {profileFailed ? "The contact email could not be loaded." : "A contact email has not been configured yet."}
              </p>
            )}
            {notice && (
              <p role={notice.type === "error" ? "alert" : "status"} className={`mt-3 text-sm ${notice.type === "error" ? "text-red-300" : "text-[#e6c77e]"}`}>
                {notice.text}
              </p>
            )}

            <button
              type="submit"
              disabled={!profile?.email}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d59b27] via-[#f1c35b] to-[#d59b27] px-5 font-serif text-lg font-semibold text-[#17120a] shadow-[0_5px_18px_rgba(214,165,58,0.22)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d276] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16120a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send aria-hidden="true" className="size-5" />
              Send Message
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-[#b9b0a2]">
              Sending opens your email app so you can review and send the message.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
