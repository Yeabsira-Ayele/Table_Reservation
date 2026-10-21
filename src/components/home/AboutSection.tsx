import { Section } from "./Section";

const SERVICES = ["Online ordering", "Pre-reservation", "Open all day", "Spotless kitchen", "Organised dining room", "Experienced chefs"];

export default function AboutSection() {
  return (
    <Section id="about" title="More than a meal">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div
          role="img"
          aria-label="Placeholder for a photo of the head chef"
          className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-full border border-border bg-soft p-8 text-center text-sm text-muted-foreground"
        >
          [Photo: head chef with spices]
        </div>
        <div>
          <p className="leading-relaxed text-muted-foreground">
            We are a neighbourhood restaurant that cares about the food on your plate and the time you spend at our
            tables. Our kitchen is open, our team is trained, and our doors are always welcoming.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {SERVICES.map((service) => (
              <li key={service} className="flex items-center gap-3 text-sm font-semibold">
                <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-primary" />
                {service}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
