import type { ReactNode } from "react";
import { CONTACT } from "@/lib/home-content";
import ContactForm from "./ContactForm";

// Links are only created once real values replace the [placeholders].
const looksLikePhone = /^\+?[0-9\s-]{7,}$/.test(CONTACT.phone);
const looksLikeEmail = /^[^@\s[\]]+@[^@\s]+\.[^@\s]+$/.test(CONTACT.email);

const iconProps = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const ICONS = {
  address: (
    <svg {...iconProps}>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  ),
  phone: (
    <svg {...iconProps}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  ),
  email: (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  hours: (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
};

function InfoCard({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-soft text-accent">{icon}</span>
      <div>
        <dt className="font-serif text-lg font-semibold">{label}</dt>
        <dd className="text-muted-foreground">{children}</dd>
      </div>
    </div>
  );
}

const linkClass = "underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-20 py-14">
      <div className="mx-auto grid max-w-5xl items-start gap-10 px-4 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 id="contact-heading" className="font-serif text-4xl font-semibold">Contact us</h2>
          <p className="mt-3 text-muted-foreground">Questions, events or large bookings? Send us a note or drop by.</p>
          <dl className="mt-8 space-y-4">
            <InfoCard icon={ICONS.address} label="Address">{CONTACT.address}</InfoCard>
            <InfoCard icon={ICONS.phone} label="Phone">
              {looksLikePhone ? <a href={`tel:${CONTACT.phone.replace(/[\s-]/g, "")}`} className={linkClass}>{CONTACT.phone}</a> : CONTACT.phone}
            </InfoCard>
            <InfoCard icon={ICONS.email} label="Email">
              {looksLikeEmail ? <a href={`mailto:${CONTACT.email}`} className={linkClass}>{CONTACT.email}</a> : CONTACT.email}
            </InfoCard>
            <InfoCard icon={ICONS.hours} label="Opening hours">{CONTACT.hours}</InfoCard>
          </dl>
        </div>
        <ContactForm recipient={CONTACT.email} />
      </div>
    </section>
  );
}
