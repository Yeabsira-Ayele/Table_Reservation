"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/#restaurant", label: "Restaurant" },
  { href: "/#hours", label: "Hours" },
  { href: "/#menu", label: "Menu" },
  { href: "/#chefs", label: "Chefs" },
  { href: "/#testimonials", label: "Testimonials" },
  { href: "/#contact", label: "Contact" },
];

const sectionIds = links
  .filter((l) => l.href.startsWith("/#"))
  .map((l) => l.href.slice(2));

const bookClass =
  "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";

export default function Navbar({ restaurantName, logoUrl }: { restaurantName: string; logoUrl: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  // Scroll-spy (home page only)
  useEffect(() => {
    if (pathname !== "/") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveHash(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const onScroll = () => {
      if (window.scrollY < 80) setActiveHash("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && activeHash === "";
    if (href.startsWith("/#"))
      return pathname === "/" && activeHash === href.slice(2);
    return pathname === href;
  };

  const handleClick = (href: string) => {
    if (href === "/") setActiveHash("");
    else if (href.startsWith("/#")) setActiveHash(href.slice(2));
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2 font-serif text-lg font-semibold" aria-label={`${restaurantName} home`}>
          {logoUrl && <Image src={logoUrl} alt="" width={36} height={36} unoptimized className="size-9 rounded-full object-cover" />}
          <span className="max-w-[35vw] truncate">{restaurantName}</span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => handleClick(l.href)}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm transition-colors hover:text-foreground ${
                  active ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}

          <Link href="/book" className={bookClass}>
            Book a table
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-black/5 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`grid transition-all duration-300 md:hidden ${
          open ? "grid-rows-[1fr] border-t border-border" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            {links.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => handleClick(l.href)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-black/5 ${
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  <span
                    className={`h-0.5 rounded-full bg-primary transition-all duration-300 ${
                      active ? "w-4" : "w-0"
                    }`}
                  />
                  {l.label}
                </Link>
              );
            })}

            <Link
              href="/book"
              onClick={() => setOpen(false)}
              className={`${bookClass} mt-2`}
            >
              Book a table
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}