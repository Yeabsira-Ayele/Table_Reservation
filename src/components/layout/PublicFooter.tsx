"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { preserveHotelSearch } from "@/lib/hotelPublicUtils";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";

export function PublicFooter({ restaurantName, logoUrl }: { restaurantName: string; logoUrl: string | null }) {
  const hotelPath = usePathname().startsWith("/rooms");
  const router = useRouter();

  function handleDineWithUs(event: MouseEvent<HTMLAnchorElement>) {
    const href = preserveHotelSearch("/#menu", window.location.search);
    if (href !== "/#menu") {
      event.preventDefault();
      router.push(href);
    }
  }

  return (
    <footer className={`border-t py-6 text-center text-sm ${hotelPath ? "border-hotel-border/60 bg-hotel-background text-hotel-muted" : "border-border bg-background text-muted-foreground"}`}>
      <div className="flex items-center justify-center gap-2">
        {logoUrl && <CloudinaryImage src={logoUrl} alt="" width={32} height={32} sizes="32px" quality={90} className="size-8 rounded-full object-cover" />}
        <p>{restaurantName}</p>
      </div>
      {hotelPath && (
        <div className="mt-2 flex items-center justify-center gap-4">
          <Link href="/rooms/find" className="underline-offset-4 hover:underline">Find my booking</Link>
          <Link href="/#menu" onClick={handleDineWithUs} className="underline-offset-4 hover:underline">Dine with us</Link>
        </div>
      )}
    </footer>
  );
}
