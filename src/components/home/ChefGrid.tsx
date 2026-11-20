import { ChefHat } from "lucide-react";
import type { PublicChef } from "@/lib/contentApi";
import { LoadingImage } from "@/components/ui/loading-image";

export function ChefGrid({ chefs }: { chefs: PublicChef[] }) {
  return (
    <>
      <header className="mb-9 text-center md:mb-10">
        <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-premium-accent">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-current sm:w-36" />
          <ChefHat className="size-12 stroke-[1.7]" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-current sm:w-36" />
        </div>
        <h2 id="chefs-heading" className="font-serif text-4xl font-semibold tracking-tight text-premium-foreground sm:text-5xl">
          Our <span className="font-serif italic font-medium text-premium-accent">Chefs</span>
        </h2>
        <div className="mt-2 flex items-center justify-center gap-4 text-premium-muted">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-premium-accent" />
          <p className="premium-accent font-serif text-lg italic">Passion in every dish</p>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-premium-accent" />
        </div>
      </header>

      {chefs.length ? (
        <ul className="grid min-w-0 auto-rows-fr items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {chefs.map((chef) => (
            <li
              key={chef.chef_id}
              className="premium-card group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] border p-4 shadow-[0_18px_42px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-premium-accent hover:shadow-[0_22px_48px_rgba(0,0,0,0.3)] sm:p-5 xl:p-6"
            >
              <svg aria-hidden="true" viewBox="0 0 100 180" className="pointer-events-none absolute left-2 top-12 -z-10 h-32 w-16 text-premium-border/35 sm:h-40 sm:w-20">
                <path d="M8 172C35 128 43 76 81 10M23 139C8 123 7 107 7 93C22 101 31 114 28 130M39 106C28 88 31 71 35 58C49 70 54 84 47 100M56 74C48 58 54 42 61 29C72 44 74 58 65 70" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
              <svg aria-hidden="true" viewBox="0 0 100 180" className="pointer-events-none absolute right-2 top-12 -z-10 h-32 w-16 -scale-x-100 text-premium-border/35 sm:h-40 sm:w-20">
                <path d="M8 172C35 128 43 76 81 10M23 139C8 123 7 107 7 93C22 101 31 114 28 130M39 106C28 88 31 71 35 58C49 70 54 84 47 100M56 74C48 58 54 42 61 29C72 44 74 58 65 70" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>

              <div className="relative mx-auto mt-1 aspect-square w-[min(68%,10rem)] overflow-hidden rounded-full border-[4px] border-premium-border bg-premium-background p-1 shadow-[0_0_0_3px_rgba(214,165,58,0.16),0_12px_30px_rgba(0,0,0,0.4)] md:w-[min(72%,12rem)]">
                {chef.photo_url ? (
                  <LoadingImage
                    src={chef.photo_url}
                    alt={`${chef.name}, ${chef.title ?? "chef"}`}
                    fill
                    sizes="(max-width: 640px) 68vw, (max-width: 1280px) 34vw, 208px"
                    className="rounded-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="premium-image-placeholder grid h-full w-full place-items-center rounded-full">
                    <ChefHat aria-hidden="true" className="size-12 stroke-[1.3]" />
                  </div>
                )}
              </div>

              <h3 className="mt-4 text-center font-serif text-2xl font-semibold sm:text-[1.7rem]">
                {chef.name}
              </h3>
              <div aria-hidden="true" className="relative mx-auto mt-2 h-px w-full max-w-56 bg-gradient-to-r from-transparent via-premium-accent to-transparent">
                <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-premium-accent bg-premium-background" />
              </div>
              {chef.title && (
                <p className="mt-2 text-center font-serif text-lg italic text-premium-accent">{chef.title}</p>
              )}
              {chef.description && (
                <p className="mt-3 flex-1 text-sm leading-relaxed">{chef.description}</p>
              )}
              <svg aria-hidden="true" viewBox="0 0 180 20" className="mx-auto mt-4 h-5 w-44 text-premium-accent">
                <path d="M0 10H69M111 10H180M72 10l5-4 5 4-5 4zM102 10l-5-4-5 4 5 4z" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M90 2l4 4-4 4-4-4zM90 10l4 4-4 4-4-4zM83 10c-5-7-10-5-9 0 1 4 5 5 9 0zm14 0c5-7 10-5 9 0-1 4-5 5-9 0z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </li>
          ))}
        </ul>
      ) : (
        <p className="premium-card rounded-2xl border p-5 text-center text-sm">
          Chef profiles will appear here when available.
        </p>
      )}
    </>
  );
}
