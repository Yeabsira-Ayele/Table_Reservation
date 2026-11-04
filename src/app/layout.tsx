import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CatalogProvider } from "@/providers/CatalogProvider";

export const metadata: Metadata = {
  title: { default: "Saffron Table", template: "%s · Saffron Table" },
  description: "Reserve a table at Saffron Table.",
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
