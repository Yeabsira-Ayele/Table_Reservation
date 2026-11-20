import { AdminHeader } from "@/components/layout/AdminHeader";
import { AdminNav } from "@/components/layout/AdminNav";
import { AuthGate } from "@/components/admin/AuthGate";
import { PublicCacheInvalidationNotice } from "@/components/admin/PublicCacheInvalidationNotice";
import { AdminFeedbackProvider } from "@/providers/AdminFeedbackProvider";
import { CatalogProvider } from "@/providers/CatalogProvider";
import { RoomEditorProvider } from "@/providers/RoomEditorProvider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <AdminFeedbackProvider>
        <CatalogProvider>
          <RoomEditorProvider>
            <div className="flex h-dvh overflow-hidden bg-background">
              <AdminNav />
              <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
                <AdminHeader />
                <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-6 sm:px-6 lg:px-8">
                  <PublicCacheInvalidationNotice />
                  {children}
                </main>
              </div>
            </div>
          </RoomEditorProvider>
        </CatalogProvider>
      </AdminFeedbackProvider>
    </AuthGate>
  );
}
