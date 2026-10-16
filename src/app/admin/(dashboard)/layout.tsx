import { AdminHeader } from "@/components/layout/AdminHeader";
import { AdminNav } from "@/components/layout/AdminNav";
import { AuthGate } from "@/components/admin/AuthGate";
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-50 bg-card/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <AdminHeader />
        <AdminNav />
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6">
        <AuthGate>{children}</AuthGate>
      </main>
    </>
  );
}
