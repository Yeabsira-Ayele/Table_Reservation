import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, UtensilsCrossed, Wheat } from "lucide-react";

const features = [
  { icon: UtensilsCrossed, title: "Choose Your Table", sub: "Real-time availability" },
  { icon: CalendarCheck, title: "Instant Confirmation", sub: "No account needed" },
  { icon: Clock, title: "Open All Day", sub: "Breakfast to dinner" },
];

export default function HeroSection() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-2">
      {/* Left: text */}
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          Reserve your table
        </p>

        <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] md:text-6xl">
          Book Your Table,
          <br />
          Enjoy the
          <br />
          <em className="text-accent">Experience</em>
        </h1>

        <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
          Share a glass of wine, a plate of fresh pasta and a table that feels like yours.
          Reserve it in a minute, no account needed.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Book a table <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/#menu"
            className="inline-flex items-center gap-2 rounded-md border border-primary px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-soft"
          >
            View menu
          </Link>
        </div>

        <ul className="mt-12 flex flex-wrap gap-y-4 border-t border-border pt-6">
          {features.map(({ icon: Icon, title, sub }, i) => (
            <li
              key={title}
              className={`flex items-center gap-3 pr-6 ${i > 0 ? "sm:border-l sm:border-border sm:pl-6" : ""}`}
            >
              <Icon className="size-6 text-accent" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: image + badge */}
      <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-soft">
          <Image
            src="/hero.jpg"
            alt="Signature dish served at our restaurant"
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="absolute -top-6 left-4 flex size-28 flex-col items-center justify-center rounded-full border-2 border-primary bg-background text-center md:-left-8 md:size-32">
          <span className="font-serif text-3xl font-semibold leading-none">20+</span>
          <span className="mt-1 text-[10px] font-medium uppercase leading-tight tracking-widest">
            Years of
            <br />
            Excellence
          </span>
          <Wheat className="mt-1 size-4 text-accent" strokeWidth={1.5} />
        </div>
      </div>
    </section>
  );
}