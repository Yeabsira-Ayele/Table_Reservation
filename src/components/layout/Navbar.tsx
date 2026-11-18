"use client";

import { useEffect, useState, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { MoonStar, SunMedium } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { preserveHotelSearch as buildHotelSearchHref } from "@/lib/hotelPublicUtils";

const links = [
  { href: "/", label: "Home" },
  { href: "/#restaurant", label: "Restaurant" },
  { href: "/#hours", label: "Hours" },
  { href: "/#menu", label: "Menu" },
  { href: "/#chefs", label: "Chefs" },
  { href: "/#testimonials", label: "Testimonials" },
  { href: "/#contact", label: "Contact" },
  { href: "/rooms", label: "Rooms", preserveStay: true },
  { href: "/rooms#hotel-search", label: "Book a room", preserveStay: true },
];

const sectionIds = links
  .filter((l) => l.href.startsWith("/#"))
  .map((l) => l.href.slice(2));

const bookClass =
  "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";
const hotelBookClass =
  "inline-flex h-10 items-center justify-center rounded-full border border-[#e2b64f] bg-[#dbb65f] px-5 text-sm font-semibold text-[#120d0a] transition-colors hover:bg-[#f0ce7d]";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("restaurant-theme-change", callback);
  return () => window.removeEventListener("restaurant-theme-change", callback);
}

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export default function Navbar({ restaurantName, logoUrl }: { restaurantName: string; logoUrl: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light");
  const hotelPath = pathname === "/rooms" || pathname.startsWith("/rooms/");

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    try {
      localStorage.setItem("restaurant-theme", nextTheme);
    } catch {
      // Theme changes still apply for this page when storage is unavailable.
    }
    window.dispatchEvent(new Event("restaurant-theme-change"));
  };

  useEffect(() => {
    if (pathname !== "/") return;

    let frameId: number | null = null;
    const updateActiveSection = () => {
      frameId = null;
      if (window.scrollY < 80) {
        setActiveHash("");
        return;
      }

      const activationPoint = window.innerHeight * 0.4;
      let currentSection = "";
      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= activationPoint) {
          currentSection = id;
        }
      });
      setActiveHash(currentSection);
    };

    const onScroll = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && activeHash === "";
    if (href.startsWith("/rooms")) return pathname === "/rooms" || pathname.startsWith("/rooms/");
    if (href.startsWith("/#"))
      return pathname === "/" && activeHash === href.slice(2);
    return pathname === href;
  };

  const preserveHotelSearch = (href: string) => {
    if (!href.startsWith("/rooms")) return href;
    return buildHotelSearchHref(href, window.location.search);
  };

  const handleClick = (href: string) => {
    if (href === "/") setActiveHash("");
    else if (href.startsWith("/#")) setActiveHash(href.slice(2));
    setOpen(false);
  };

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/rooms")) {
      const nextHref = preserveHotelSearch(href);
      if (nextHref !== href) {
        event.preventDefault();
        router.push(nextHref);
      }
    }
    handleClick(href);
  };

  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur ${hotelPath ? "border-hotel-border/70 bg-hotel-background/95 text-hotel-foreground" : "border-border bg-background/95"}`}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className={`flex min-h-11 items-center gap-2 font-serif text-lg font-semibold ${hotelPath ? "text-hotel-foreground" : ""}`} aria-label={`${restaurantName} home`}>
          {logoUrl && <Image src={logoUrl} alt="" width={36} height={36} sizes="36px" quality={90} className="size-9 rounded-full object-cover" />}
          <span className="max-w-[35vw] truncate">{restaurantName}</span>
        </Link>

        <div className="hidden items-center gap-3 lg:flex xl:gap-5">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={(event) => handleNavClick(event, l.href)}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm transition-colors hover:text-foreground ${
                  hotelPath
                    ? active ? "text-hotel-accent" : "text-hotel-muted hover:text-hotel-foreground"
                    : active ? "text-foreground" : "text-muted-foreground"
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

          <button
            type="button"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-accent/10 ${hotelPath ? "border-hotel-border bg-hotel-card text-hotel-accent" : "border-border bg-background/80 text-foreground"}`}
          >
            {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
          </button>

          <Link href="/book" className={hotelPath ? hotelBookClass : bookClass}>
            Book a table
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-accent/10 ${hotelPath ? "border-hotel-border bg-hotel-card text-hotel-accent" : "border-border bg-background/80 text-foreground"}`}
          >
            {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
          </button>

          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-md lg:hidden ${hotelPath ? "text-hotel-accent hover:bg-hotel-border/10" : "hover:bg-black/5"}`}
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
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`grid transition-all duration-300 lg:hidden ${
          open ? `grid-rows-[1fr] border-t ${hotelPath ? "border-hotel-border/50" : "border-border"}` : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className={`flex flex-col gap-1 px-4 py-3 ${hotelPath ? "bg-hotel-background" : ""}`}>
            {links.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={(event) => handleNavClick(event, l.href)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-black/5 ${
                    hotelPath
                      ? active ? "font-medium text-hotel-accent" : "text-hotel-muted"
                      : active ? "font-medium text-foreground" : "text-muted-foreground"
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

            <Link href="/book" onClick={() => setOpen(false)} className={`${hotelPath ? hotelBookClass : bookClass} mt-2`}>
              Book a table
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}