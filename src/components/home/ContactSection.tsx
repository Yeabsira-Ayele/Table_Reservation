"use client";

import Link from "next/link";
import {
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  CheckCircle2,
  X,
  XCircle,
  UserRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { LoadingStatus, Spinner } from "@/components/ui/loading";
import { humanizeApiError } from "@/lib/api";
import { submitContactMessage } from "@/lib/contentApi";
import type { OpeningHour, RestaurantProfile } from "@/lib/contentApi";

type ContactSectionProps = {
  profile: RestaurantProfile | null;
  profileFailed: boolean;
  hours: OpeningHour[] | null;
  hoursFailed: boolean;
};

export function ContactSection({ profile, profileFailed, hours, hoursFailed }: ContactSectionProps) {
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loadedMapUrl, setLoadedMapUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mapQuery = profile?.latitude != null && profile.longitude != null
    ? `${profile.latitude},${profile.longitude}`
    : profile?.address;
  const mapHref = mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}` : null;
  const mapEmbedHref = mapQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed` : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setNotice({ type: "error", text: "Please complete all fields before sending." });
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      await submitContactMessage({ name, email, message });
      form.reset();
      setNotice({ type: "success", text: "Thanks! Your message has been saved for the restaurant team." });
    } catch (cause) {
      setNotice({ type: "error", text: humanizeApiError(cause) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="premium-section relative isolate scroll-mt-20 overflow-hidden py-14 md:py-20"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <header className="mb-9 text-center md:mb-12">
          <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-premium-accent">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-36" />
            <MapPin className="size-11 fill-current stroke-current" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-36" />
          </div>
          <h2 id="contact-heading" className="font-serif text-4xl font-semibold tracking-tight text-premium-foreground sm:text-5xl">
            <span className="italic font-medium text-premium-accent">Contact</span>
          </h2>
          <p className="premium-accent mt-1 font-serif text-lg italic">We&apos;d love to hear from you</p>
          <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-premium-muted sm:text-base">
            Visit us, call us, or send us a message. We&apos;re here to make your dining experience special.
          </p>
        </header>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <article className="premium-card group relative isolate col-span-full overflow-hidden rounded-[1.7rem] border p-4 shadow-[0_16px_38px_rgba(0,0,0,0.2)] transition hover:border-premium-accent sm:p-5">
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f2bf4e] to-transparent shadow-[0_0_12px_#f2bf4e]" />
              <div className="grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center">
                <div className="flex items-start gap-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent shadow-[0_0_0_3px_rgba(215,166,59,0.12)]">
                    <MapPin aria-hidden="true" className="size-7" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold">Our Location</h3>
                    {profileFailed ? (
                      <p role="alert" className="mt-1 text-sm text-danger">Location details could not be loaded.</p>
                    ) : profile?.address ? (
                      <p className="mt-1 text-sm leading-relaxed text-premium-muted">{profile.address}</p>
                    ) : (
                      <p className="mt-1 text-sm text-premium-muted">Location details have not been added yet.</p>
                    )}
                  </div>
                </div>
                <div className="premium-map-placeholder relative min-h-40 overflow-hidden rounded-xl border sm:min-h-44">
                  {mapEmbedHref ? (
                    <>
                      {loadedMapUrl !== mapEmbedHref && (
                        <div className="absolute inset-0 grid place-items-center">
                          <LoadingStatus label="Loading map" />
                        </div>
                      )}
                      <iframe
                        title="Map showing the restaurant location"
                        src={mapEmbedHref}
                        loading="lazy"
                        onLoad={() => setLoadedMapUrl(mapEmbedHref)}
                        referrerPolicy="no-referrer-when-downgrade"
                        className="absolute inset-0 size-full border-0"
                      />
                      {mapHref && (
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-premium-background/95 px-3 py-2 text-xs font-medium text-premium-accent shadow-lg transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent"
                        >
                          View on Google Maps
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </>
                  ) : (
                    <div className="grid h-full min-h-40 place-items-center px-4 text-center text-sm text-premium-muted">
                      Map location is not available yet.
                    </div>
                  )}
                </div>
              </div>
            </article>

            {profile?.phone && (
              <a
                href={`tel:${profile.phone}`}
                className="premium-card group flex min-h-24 items-center gap-4 rounded-[1.4rem] border p-4 shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-premium-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent">
                  <Phone aria-hidden="true" className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="premium-title block font-serif text-lg font-semibold">Call Us</span>
                  <span className="block break-words text-sm text-premium-muted">{profile.phone}</span>
                </span>
              </a>
            )}

            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="premium-card group flex min-h-24 items-center gap-4 rounded-[1.4rem] border p-4 shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-premium-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent">
                  <Mail aria-hidden="true" className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="premium-title block font-serif text-lg font-semibold">Email Us</span>
                  <span className="block break-all text-sm text-premium-muted">{profile.email}</span>
                </span>
              </a>
            )}

            <div className="premium-card col-span-full flex items-center gap-3 rounded-xl border px-4 py-3 text-sm">
              <Clock3 aria-hidden="true" className="size-5 shrink-0 text-premium-accent" />
              <span>
                {hoursFailed
                  ? "Opening hours are temporarily unavailable."
                  : hours?.length
                    ? "Check our weekly schedule for today’s opening hours."
                    : "Opening hours have not been posted yet."}
              </span>
              {!hoursFailed && !!hours?.length && (
                <Link href="#hours" className="ml-auto shrink-0 font-medium text-premium-accent underline underline-offset-4 hover:text-primary">
                  View hours
                </Link>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="premium-card relative overflow-hidden rounded-[1.7rem] border p-5 shadow-[0_18px_42px_rgba(0,0,0,0.22)] sm:p-7"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#f2bf4e] to-transparent shadow-[0_0_14px_#f2bf4e]" />
            <div className="mb-5 flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-premium-border bg-premium-background text-premium-accent">
                <MessageCircle aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h3 className="font-serif text-2xl font-semibold">Send Us a Message</h3>
                <p className="mt-1 text-sm leading-relaxed text-premium-muted">Your feedback and inquiries are important to us.</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="relative block">
                <span className="sr-only">Your name</span>
                <UserRound aria-hidden="true" className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-premium-accent" />
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  required
                  placeholder="Your Name"
                  className="premium-input h-12 w-full rounded-xl border pl-12 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-premium-accent focus:ring-2 focus:ring-premium-accent/25"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Your email</span>
                <Mail aria-hidden="true" className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-premium-accent" />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  placeholder="Your Email"
                  className="premium-input h-12 w-full rounded-xl border pl-12 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-premium-accent focus:ring-2 focus:ring-premium-accent/25"
                />
              </label>
              <label className="relative block">
                <span className="sr-only">Your message</span>
                <MessageCircle aria-hidden="true" className="absolute left-4 top-4 size-5 text-premium-accent" />
                <textarea
                  name="message"
                  rows={4}
                  maxLength={2000}
                  required
                  placeholder="Your Message..."
                  className="premium-input w-full resize-y rounded-xl border py-3 pl-12 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-premium-accent focus:ring-2 focus:ring-premium-accent/25"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d59b27] via-[#f1c35b] to-[#d59b27] px-5 font-serif text-lg font-semibold text-[#17120a] shadow-[0_5px_18px_rgba(214,165,58,0.22)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-premium-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? <><Spinner /><span>Sending message…</span></> : <><Send aria-hidden="true" className="size-5" />Send Message</>}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-premium-muted">
              Your message will be saved for the restaurant team to review.
            </p>
          </form>
        </div>
      </div>
      {notice && (
        <div className="fixed bottom-4 right-4 z-[100] w-[min(24rem,calc(100vw-2rem))]">
          <div
            role={notice.type === "error" ? "alert" : "status"}
            aria-live={notice.type === "error" ? "assertive" : "polite"}
            className={`flex items-start gap-3 rounded-xl border bg-card p-4 text-sm text-foreground shadow-lg ${
              notice.type === "success" ? "border-success/50" : "border-danger/50"
            }`}
          >
            {notice.type === "success"
              ? <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
              : <XCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />}
            <p className="min-w-0 flex-1">{notice.text}</p>
            <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)} className="rounded p-1 text-muted-foreground hover:bg-soft hover:text-foreground">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
