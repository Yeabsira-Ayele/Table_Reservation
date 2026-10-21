import clsx from "clsx";
import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  children: ReactNode;
};

// Shared wrapper so every home section has the same width, spacing and heading.
// scroll-mt keeps the heading clear of the sticky navbar when jumping to #id.
export function Section({ id, title, intro, align = "left", children }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-20 py-14">
      <div className="mx-auto max-w-5xl px-4">
        <div className={clsx("mb-8 max-w-2xl", align === "center" && "mx-auto text-center")}>
          <h2 id={headingId} className="font-serif text-3xl font-semibold">{title}</h2>
          {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
