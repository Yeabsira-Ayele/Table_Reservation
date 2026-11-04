import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CatalogProvider } from "@/providers/CatalogProvider";

export const metadata: Metadata = {
  title: { default: "Restaurant reservations", template: "%s · Restaurant reservations" },
  description: "Restaurant details and reservations.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <CatalogProvider>{children}</CatalogProvider>
      </body>
    </html>
  );
}
