import { Section } from "./Section";

const SERVICES = ["Online-reservation",  "Spotless kitchen", "Organised dining room", "Experienced chefs"];

export default function AboutSection() {
  return (
    <Section id="about" title="More than a meal">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div
  className="mx-auto flex aspect-square w-full max-w-sm overflow-hidden rounded-2xl ..."
>
  <img
    src="/chefs/headchef.jpg"
    alt="Head chef"
    className="h-full w-full object-cover"
  />
</div>
        <div>
          <div className="space-y-5">
  <span className="inline-block text-sm font-semibold uppercase tracking-[0.2em] text-accent">
    Our story
  </span>

  <p className="border-l-4 border-primary pl-5 font-serif text-xl italic leading-relaxed text-foreground md:text-2xl">
    A neighbourhood restaurant that cares about the food on your plate and the time you spend at our tables.
  </p>

  <p className="text-lg leading-8 text-muted-foreground first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-accent">
    Our kitchen is open, our team is trained, and our doors are always welcoming. Come hungry, stay as long as
    you like, and leave feeling like part of the family.
  </p>
</div>
         <ul className="mt-8 grid gap-4 sm:grid-cols-2">
  {SERVICES.map((service) => (
    <li
      key={service}
      className="group flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
    >
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/20 text-xs font-bold text-accent transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
      >
        ✓
      </span>
      {service}
    </li>
  ))}
</ul>
        </div>
      </div>
    </Section>
  );
}
