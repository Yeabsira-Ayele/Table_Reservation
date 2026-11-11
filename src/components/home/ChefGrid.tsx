import Image from "next/image";
import { ChefHat } from "lucide-react";
import type { PublicChef } from "@/lib/contentApi";

export function ChefGrid({ chefs }: { chefs: PublicChef[] }) {
  return (
    <>
      <header className="mb-9 text-center md:mb-10">
        <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-[#d9a83b]">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-current sm:w-36" />
          <ChefHat className="size-12 stroke-[1.7]" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-current sm:w-36" />
        </div>
        <h2 id="chefs-heading" className="font-serif text-4xl font-semibold tracking-tight text-[#f6f1e8] sm:text-5xl">
          Our <span className="font-serif italic font-medium text-[#e2b64f]">Chefs</span>
        </h2>
        <div className="mt-2 flex items-center justify-center gap-4 text-[#dbcaa7]">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-[#d6a53a]" />
          <p className="font-serif text-lg italic">Passion in every dish</p>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-[#d6a53a]" />
        </div>
      </header>

      {chefs.length ? (
        <ul className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {chefs.map((chef) => (
            <li
              key={chef.chef_id}
              className="group relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#ad7f2c] bg-[linear-gradient(145deg,rgba(42,34,22,0.94),rgba(17,15,12,0.98)_70%)] p-5 shadow-[0_18px_42px_rgba(0,0,0,0.38)] transition duration-300 hover:-translate-y-1 hover:border-[#e1b54c] hover:shadow-[0_22px_48px_rgba(0,0,0,0.5)] sm:p-6"
            >
              <svg aria-hidden="true" viewBox="0 0 100 180" className="pointer-events-none absolute left-2 top-12 -z-10 h-32 w-16 text-[#d3a33c]/35 sm:h-40 sm:w-20">
                <path d="M8 172C35 128 43 76 81 10M23 139C8 123 7 107 7 93C22 101 31 114 28 130M39 106C28 88 31 71 35 58C49 70 54 84 47 100M56 74C48 58 54 42 61 29C72 44 74 58 65 70" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
              <svg aria-hidden="true" viewBox="0 0 100 180" className="pointer-events-none absolute right-2 top-12 -z-10 h-32 w-16 -scale-x-100 text-[#d3a33c]/35 sm:h-40 sm:w-20">
                <path d="M8 172C35 128 43 76 81 10M23 139C8 123 7 107 7 93C22 101 31 114 28 130M39 106C28 88 31 71 35 58C49 70 54 84 47 100M56 74C48 58 54 42 61 29C72 44 74 58 65 70" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>

              <div className="relative mx-auto mt-1 aspect-square w-[min(68%,12rem)] overflow-hidden rounded-full border-[4px] border-[#d6a53a] bg-[#21190d] p-1 shadow-[0_0_0_3px_rgba(214,165,58,0.16),0_12px_30px_rgba(0,0,0,0.4)] sm:w-[min(72%,13rem)]">
                {chef.photo_url ? (
                  <Image
                    src={chef.photo_url}
                    alt={`${chef.name}, ${chef.title ?? "chef"}`}
                    fill
                    sizes="(max-width: 640px) 68vw, (max-width: 1280px) 34vw, 208px"
                    unoptimized
                    className="rounded-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#503719,#1d170e_68%)] text-[#d6a53a]">
                    <ChefHat aria-hidden="true" className="size-12 stroke-[1.3]" />
                  </div>
                )}
              </div>

              <h3 className="mt-4 text-center font-serif text-2xl font-semibold text-[#f4efe6] sm:text-[1.7rem]">
                {chef.name}
              </h3>
              <div aria-hidden="true" className="relative mx-auto mt-2 h-px w-full max-w-56 bg-gradient-to-r from-transparent via-[#d6a53a] to-transparent">
                <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#e5b54b] bg-[#21190d]" />
              </div>
              {chef.title && (
                <p className="mt-2 text-center font-serif text-lg italic text-[#e2b64f]">{chef.title}</p>
              )}
              {chef.description && (
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#d0c8bb]">{chef.description}</p>
              )}
              <svg aria-hidden="true" viewBox="0 0 180 20" className="mx-auto mt-4 h-5 w-44 text-[#d6a53a]">
                <path d="M0 10H69M111 10H180M72 10l5-4 5 4-5 4zM102 10l-5-4-5 4 5 4z" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M90 2l4 4-4 4-4-4zM90 10l4 4-4 4-4-4zM83 10c-5-7-10-5-9 0 1 4 5 5 9 0zm14 0c5-7 10-5 9 0-1 4-5 5-9 0z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-[#9e762b] bg-[#17140f] p-5 text-center text-sm text-[#d7c7a6]">
          Chef profiles will appear here when available.
        </p>
      )}
    </>
  );
}
