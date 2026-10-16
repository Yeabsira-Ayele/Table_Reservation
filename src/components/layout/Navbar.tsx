import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Guest navbar. No "Admin" link here: staff use /admin/login (see footer link).
export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-serif text-xl font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Saffron Table
        </Link>
        <nav aria-label="Main">
          <Link href="/" className={buttonVariants({ size: "md" }) + " rounded-full"}>Book a table</Link>
        </nav>
      </div>
    </header>
  );
}
