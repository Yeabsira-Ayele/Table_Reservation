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

const themeScript = `
  (function () {
    try {
      const savedTheme = localStorage.getItem('restaurant-theme');
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const nextTheme = savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : systemDark ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme;
    } catch (error) {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
    }
  })();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <CatalogProvider>{children}</CatalogProvider>
      </body>
    </html>
  );
}
