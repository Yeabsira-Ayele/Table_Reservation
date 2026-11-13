import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import { getPublicProfile } from "@/lib/contentApi";
import { humanizeApiError } from "@/lib/api";
import type { RestaurantProfile } from "@/lib/contentApi";
import { SharedRestaurantViewerProvider } from "@/components/SharedRestaurantViewer";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const profile = await getPublicProfile();
    const name = profile.name?.trim() || "Restaurant";
    return {
      title: { absolute: name },
      description: profile.description?.trim() || `${name} reservations and restaurant information.`,
    };
  } catch {
    return { title: { absolute: "Restaurant reservations" }, description: "Restaurant details and reservations." };
  }
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let profile: RestaurantProfile | null = null;
  let profileError: string | null = null;
  try {
    profile = await getPublicProfile();
  } catch (cause) {
    profileError = humanizeApiError(cause);
  }
  const name = profile?.name?.trim() || "Restaurant";

  return (
    <>
      <Navbar restaurantName={name} logoUrl={profile?.logo_url ?? null} />
      {profileError && <p role="status" className="bg-soft px-4 py-2 text-center text-sm text-muted-foreground">Restaurant details are temporarily unavailable.</p>}
      <SharedRestaurantViewerProvider>
        <main>{children}</main>
      </SharedRestaurantViewerProvider>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2">
          {profile?.logo_url && <Image src={profile.logo_url} alt="" width={32} height={32} unoptimized className="size-8 rounded-full object-cover" />}
          <p>{name}</p>
        </div>
        <Link href="/admin/login" className="mt-2 inline-block underline-offset-4 hover:underline">Staff login</Link>
      </footer>
    </>
  );
}
