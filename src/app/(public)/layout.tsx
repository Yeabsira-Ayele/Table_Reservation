import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import { PublicViewerBoundary } from "@/components/PublicViewerBoundary";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { getPublicProfile } from "@/lib/contentApi";
import { humanizeApiError } from "@/lib/api";
import type { RestaurantProfile } from "@/lib/contentApi";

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
      <main>
        <PublicViewerBoundary>{children}</PublicViewerBoundary>
      </main>
      <PublicFooter restaurantName={name} logoUrl={profile?.logo_url ?? null} />
    </>
  );
}
