import Image from "next/image";
import { Card } from "@/components/ui/card";
import { CHEFS } from "@/lib/home-content";
import { Section } from "./Section";

export default function ChefsSection() {
  return (
    <Section id="chefs" title="Meet our chefs" intro="The hands behind every plate.">
      <ul className="grid gap-4 sm:grid-cols-3">
        {CHEFS.map((chef) => (
          <li key={chef.id}>
            <Card className="flex h-full flex-col items-center gap-2 text-center">
              {chef.image ? (
                <Image
                  src={chef.image}
                  alt={`${chef.role} ${chef.name}`}
                  width={96}
                  height={96}
                  className="size-24 rounded-full border border-border object-cover object-top"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex size-24 items-center justify-center rounded-full bg-soft font-serif text-3xl text-accent"
                >
                  {chef.role.charAt(0)}
                </span>
              )}
              <h3 className="font-serif text-lg font-semibold">{chef.name}</h3>
              <p className="text-sm font-semibold text-accent">{chef.role}</p>
              <p className="text-sm text-muted-foreground">{chef.bio}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}